from datetime import timedelta

from django.conf import settings
from django.db.models import Sum, Q
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from accounts.serializers import (
    OrderSerializer,
    ProductSerializer,
)

from accounts.models import (
    User,
    Category,
    Product,
    ProductVariant,
    Inventory,
    Order,
    OrderItem,
    Payment,
)


# ============================================================
# IMAGE URL HELPER
# ============================================================

def get_image_url(image):
    """
    Build the complete backend image URL using BACKEND_URL
    from Django settings.
    """

    if not image or not image.image:
        return None

    backend_url = getattr(
        settings,
        "BACKEND_URL",
        "http://127.0.0.1:8000"
    )

    return (
        backend_url.rstrip("/")
        + image.image.url
    )


# ============================================================
# DASHBOARD
# ============================================================

class DashboardAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # ==================================================
        # ADMIN ACCESS CHECK
        # ==================================================

        if not request.user.is_staff and not request.user.is_superuser:
            return Response(
                {
                    "detail": "Only admins can access the dashboard."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ==================================================
        # DATE INFORMATION
        # ==================================================

        now = timezone.now()

        today = now.date()

        yesterday = today - timedelta(days=1)

        seven_days_ago = today - timedelta(days=6)

        # ==================================================
        # BASIC STORE STATISTICS
        # ==================================================

        total_users = User.objects.count()

        total_products = Product.objects.count()

        total_categories = Category.objects.count()

        total_orders = Order.objects.count()

        # ==================================================
        # TOTAL REVENUE
        # ==================================================

        revenue = (
            Order.objects
            .exclude(status="cancelled")
            .aggregate(
                total=Sum("total_amount")
            )["total"] or 0
        )

        # ==================================================
        # ORDER STATUS
        # ==================================================

        pending_orders = Order.objects.filter(
            status="pending"
        ).count()

        confirmed_orders = Order.objects.filter(
            status="confirmed"
        ).count()

        shipped_orders = Order.objects.filter(
            status="shipped"
        ).count()

        delivered_orders = Order.objects.filter(
            status="delivered"
        ).count()

        cancelled_orders = Order.objects.filter(
            status="cancelled"
        ).count()

        # ==================================================
        # PAYMENT STATISTICS
        # ==================================================

        successful_payments = Payment.objects.filter(
            payment_status="success"
        ).count()

        pending_payments = Payment.objects.filter(
            payment_status="pending"
        ).count()

        failed_payments = Payment.objects.filter(
            payment_status="failed"
        ).count()

        pending_payment_amount = (
            Payment.objects
            .filter(payment_status="pending")
            .aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        # ==================================================
        # INVENTORY STATISTICS
        # ==================================================

        low_stock = Inventory.objects.filter(
            stock_quantity__lte=5,
            stock_quantity__gt=0
        ).count()

        out_of_stock = Inventory.objects.filter(
            stock_quantity=0
        ).count()

        # ==================================================
        # LOW STOCK PRODUCTS
        # ==================================================

        low_stock_items = (
            Inventory.objects
            .filter(
                stock_quantity__lte=5,
                stock_quantity__gt=0
            )
            .select_related(
                "variant__product"
            )
            .order_by("stock_quantity")
        )

        low_stock_products = []

        for inventory in low_stock_items:

            low_stock_products.append(
                {
                    "product_id": inventory.variant.product.id,
                    "product_name": inventory.variant.product.name,
                    "variant_id": inventory.variant.id,
                    "sku": inventory.variant.sku,
                    "stock": inventory.stock_quantity,
                }
            )

        # ==================================================
        # TODAY'S REVENUE
        # ==================================================

        today_revenue = (
            Order.objects
            .filter(
                order_date__date=today
            )
            .exclude(
                status="cancelled"
            )
            .aggregate(
                total=Sum("total_amount")
            )["total"] or 0
        )

        # ==================================================
        # YESTERDAY'S REVENUE
        # ==================================================

        yesterday_revenue = (
            Order.objects
            .filter(
                order_date__date=yesterday
            )
            .exclude(
                status="cancelled"
            )
            .aggregate(
                total=Sum("total_amount")
            )["total"] or 0
        )

        # ==================================================
        # TODAY'S ORDERS
        # ==================================================

        today_orders = Order.objects.filter(
            order_date__date=today
        ).count()

        # ==================================================
        # SEVEN DAY REVENUE CHART
        # ==================================================

        seven_day_orders = (
            Order.objects
            .filter(
                order_date__date__gte=seven_days_ago,
                order_date__date__lte=today
            )
            .exclude(
                status="cancelled"
            )
        )

        revenue_chart = []

        for day_offset in range(7):

            chart_date = (
                seven_days_ago
                + timedelta(days=day_offset)
            )

            day_data = seven_day_orders.filter(
                order_date__date=chart_date
            )

            day_revenue = (
                day_data.aggregate(
                    total=Sum("total_amount")
                )["total"] or 0
            )

            day_orders = day_data.count()

            revenue_chart.append(
                {
                    "date": str(chart_date),
                    "day": chart_date.strftime("%a"),
                    "revenue": str(day_revenue),
                    "orders": day_orders,
                }
            )

        # ==================================================
        # TOP SELLING PRODUCTS
        # ==================================================

        top_products = (
            OrderItem.objects
            .exclude(
                order__status="cancelled"
            )
            .values(
                "variant__product__id",
                "variant__product__name"
            )
            .annotate(
                total_sold=Sum("quantity")
            )
            .order_by("-total_sold")[:5]
        )

        top_products_data = []

        for product in top_products:

            top_products_data.append(
                {
                    "product_id": product[
                        "variant__product__id"
                    ],
                    "product_name": product[
                        "variant__product__name"
                    ],
                    "total_sold": product[
                        "total_sold"
                    ],
                }
            )

        # ==================================================
        # RECENT ORDERS
        # ==================================================

        recent_orders = (
            Order.objects
            .select_related("user")
            .order_by("-order_date")[:5]
        )

        recent_orders_data = []

        for order in recent_orders:

            recent_orders_data.append(
                {
                    "id": order.id,
                    "user": order.user.email,
                    "status": order.status,
                    "total_amount": str(
                        order.total_amount
                    ),
                    "order_date": order.order_date,
                }
            )

        # ==================================================
        # RECENT PRODUCTS
        # ==================================================

        recent_products = (
            Product.objects
            .select_related("category")
            .prefetch_related(
                "productimage_set"
            )
            .order_by("-id")[:5]
        )

        recent_products_data = []

        for product in recent_products:

            image = product.productimage_set.first()

            image_url = get_image_url(image)

            recent_products_data.append(
                {
                    "id": product.id,
                    "name": product.name,
                    "price": str(product.price),
                    "category": (
                        product.category.name
                        if product.category
                        else None
                    ),
                    "image": image_url,
                }
            )

        # ==================================================
        # FINAL RESPONSE
        # ==================================================

        return Response(
            {
                "total_users": total_users,
                "total_products": total_products,
                "total_categories": total_categories,
                "total_orders": total_orders,
                "total_revenue": str(revenue),

                "orders": {
                    "pending": pending_orders,
                    "confirmed": confirmed_orders,
                    "shipped": shipped_orders,
                    "delivered": delivered_orders,
                    "cancelled": cancelled_orders,
                },

                "payments": {
                    "successful": successful_payments,
                    "pending": pending_payments,
                    "failed": failed_payments,
                    "pending_amount": str(
                        pending_payment_amount
                    ),
                },

                "inventory": {
                    "low_stock": low_stock,
                    "out_of_stock": out_of_stock,
                    "low_stock_products": low_stock_products,
                },

                "analytics": {
                    "today_revenue": str(
                        today_revenue
                    ),
                    "yesterday_revenue": str(
                        yesterday_revenue
                    ),
                    "today_orders": today_orders,
                    "revenue_chart": revenue_chart,
                },

                "top_products": top_products_data,

                "recent_orders": recent_orders_data,

                "recent_products": recent_products_data,
            }
        )


# ============================================================
# ADMIN ORDERS
# ============================================================

class AdminOrdersAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):

        # ==========================================
        # ADMIN ONLY
        # ==========================================

        if not request.user.is_staff and not request.user.is_superuser:
            return Response(
                {
                    "detail":
                    "Only admins can access dashboard orders."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ==========================================
        # SINGLE ORDER
        # ==========================================

        if pk:

            try:
                order = Order.objects.get(pk=pk)

            except Order.DoesNotExist:

                return Response(
                    {
                        "detail": "Order not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            serializer = OrderSerializer(order)

            return Response(serializer.data)

        # ==========================================
        # ALL ORDERS
        # ==========================================

        orders = (
            Order.objects
            .select_related("user", "address")
            .order_by("-order_date")
        )

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(serializer.data)

    # ==========================================
    # UPDATE ORDER STATUS
    # ==========================================

    def patch(self, request, pk):

        if not request.user.is_staff and not request.user.is_superuser:
            return Response(
                {
                    "detail":
                    "Only admins can update orders."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:

            order = Order.objects.get(pk=pk)

        except Order.DoesNotExist:

            return Response(
                {
                    "detail": "Order not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        if "status" not in request.data:

            return Response(
                {
                    "detail": "Status is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        order.status = request.data["status"]

        order.save()

        serializer = OrderSerializer(order)

        return Response(serializer.data)


# ============================================================
# ADMIN USERS
# ============================================================

class AdminUsersAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):

        # ==========================================
        # ADMIN PERMISSION
        # ==========================================

        if not request.user.is_staff and not request.user.is_superuser:

            return Response(
                {
                    "detail":
                    "Only admins can access dashboard users."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ==========================================
        # SINGLE USER
        # ==========================================

        if pk:

            try:

                user = User.objects.get(pk=pk)

            except User.DoesNotExist:

                return Response(
                    {
                        "detail": "User not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "date_joined": user.date_joined,
                    "is_active": user.is_active,
                    "is_staff": user.is_staff,
                    "is_superuser": user.is_superuser,
                }
            )

        # ==========================================
        # ALL USERS
        # ==========================================

        users = User.objects.all().order_by(
            "-date_joined"
        )

        user_data = []

        for user in users:

            # --------------------------------------
            # ORDER INFORMATION
            # --------------------------------------

            orders = Order.objects.filter(
                user=user
            )

            order_count = orders.count()

            total_spent = orders.aggregate(
                total=Sum("total_amount")
            )["total"] or 0

            # --------------------------------------
            # USER DATA
            # --------------------------------------

            user_data.append(
                {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "date_joined": user.date_joined,
                    "is_active": user.is_active,
                    "is_staff": user.is_staff,
                    "is_superuser": user.is_superuser,
                    "order_count": order_count,
                    "total_spent": total_spent,
                }
            )

        return Response(user_data)


# ============================================================
# ADMIN PRODUCTS
# ============================================================

class AdminProductsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # ========================================================
    # ADMIN ACCESS CHECK
    # ========================================================

    def admin_check(self, request):

        if not request.user.is_staff and not request.user.is_superuser:

            return Response(
                {
                    "detail":
                    "Only admins can access dashboard products."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        return None

    # ========================================================
    # GET PRODUCTS / PRODUCT DETAIL
    # ========================================================

    def get(self, request, pk=None):

        permission_error = self.admin_check(request)

        if permission_error:

            return permission_error

        # ========================================================
        # SINGLE PRODUCT
        # ========================================================

        if pk:

            try:

                product = (
                    Product.objects
                    .select_related("category")
                    .prefetch_related(
                        "productimage_set"
                    )
                    .get(pk=pk)
                )

            except Product.DoesNotExist:

                return Response(
                    {
                        "detail":
                        "Product not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            # ----------------------------------------------------
            # PRODUCT IMAGE
            # ----------------------------------------------------

            image = product.productimage_set.first()

            image_url = get_image_url(image)

            # ----------------------------------------------------
            # VARIANT COUNT
            # ----------------------------------------------------

            variant_count = ProductVariant.objects.filter(
                product=product
            ).count()

            # ----------------------------------------------------
            # STOCK
            # ----------------------------------------------------

            stock_quantity = (
                Inventory.objects
                .filter(
                    variant__product=product
                )
                .aggregate(
                    total=Sum("stock_quantity")
                )["total"] or 0
            )

            # ----------------------------------------------------
            # PRODUCT RESPONSE
            # ----------------------------------------------------

            return Response(
                {
                    "id": product.id,
                    "name": product.name,
                    "description": product.description,
                    "price": product.price,
                    "category": (
                        product.category.name
                        if product.category
                        else None
                    ),
                    "category_id": (
                        product.category.id
                        if product.category
                        else None
                    ),
                    "image": image_url,
                    "variant_count": variant_count,
                    "stock_quantity": stock_quantity,
                },
                status=status.HTTP_200_OK
            )

        # ========================================================
        # ALL PRODUCTS
        # ========================================================

        products = (
            Product.objects
            .select_related("category")
            .prefetch_related("productimage_set")
            .order_by("-id")
        )

        # ========================================================
        # SEARCH
        # ========================================================

        search = request.query_params.get("search")

        if search:

            products = products.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search)
            )

        # ========================================================
        # CATEGORY FILTER
        # ========================================================

        category = request.query_params.get("category")

        if category:

            products = products.filter(
                category_id=category
            )

        # ========================================================
        # MINIMUM PRICE
        # ========================================================

        min_price = request.query_params.get("min_price")

        if min_price:

            products = products.filter(
                price__gte=min_price
            )

        # ========================================================
        # MAXIMUM PRICE
        # ========================================================

        max_price = request.query_params.get("max_price")

        if max_price:

            products = products.filter(
                price__lte=max_price
            )

        # ========================================================
        # SORTING
        # ========================================================

        ordering = request.query_params.get("ordering")

        if ordering in [
            "price",
            "-price",
            "name",
            "-name"
        ]:

            products = products.order_by(ordering)

        # ========================================================
        # PRODUCT DATA
        # ========================================================

        product_data = []

        for product in products:

            # ----------------------------------------------------
            # IMAGE
            # ----------------------------------------------------

            image = product.productimage_set.first()

            image_url = get_image_url(image)

            # ----------------------------------------------------
            # VARIANTS
            # ----------------------------------------------------

            variant_count = ProductVariant.objects.filter(
                product=product
            ).count()

            # ----------------------------------------------------
            # STOCK
            # ----------------------------------------------------

            stock_quantity = (
                Inventory.objects
                .filter(
                    variant__product=product
                )
                .aggregate(
                    total=Sum("stock_quantity")
                )["total"] or 0
            )

            # ----------------------------------------------------
            # PRODUCT DATA
            # ----------------------------------------------------

            product_data.append(
                {
                    "id": product.id,
                    "name": product.name,
                    "description": product.description,
                    "price": product.price,
                    "category": (
                        product.category.name
                        if product.category
                        else None
                    ),
                    "category_id": (
                        product.category.id
                        if product.category
                        else None
                    ),
                    "image": image_url,
                    "variant_count": variant_count,
                    "stock_quantity": stock_quantity,
                }
            )

        return Response(
            product_data,
            status=status.HTTP_200_OK
        )

    # ========================================================
    # CREATE PRODUCT
    # ========================================================

    def post(self, request):

        permission_error = self.admin_check(request)

        if permission_error:

            return permission_error

        serializer = ProductSerializer(
            data=request.data
        )

        if serializer.is_valid():

            product = serializer.save()

            return Response(
                {
                    "message":
                    "Product created successfully.",

                    "product":
                    serializer.data,
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # ========================================================
    # UPDATE PRODUCT
    # ========================================================

    def patch(self, request, pk):

        permission_error = self.admin_check(request)

        if permission_error:

            return permission_error

        try:

            product = Product.objects.get(
                pk=pk
            )

        except Product.DoesNotExist:

            return Response(
                {
                    "detail":
                    "Product not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = ProductSerializer(
            product,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message":
                    "Product updated successfully.",

                    "product":
                    serializer.data,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # ========================================================
    # DELETE PRODUCT
    # ========================================================

    def delete(self, request, pk):

        permission_error = self.admin_check(request)

        if permission_error:

            return permission_error

        try:

            product = Product.objects.get(
                pk=pk
            )

        except Product.DoesNotExist:

            return Response(
                {
                    "detail":
                    "Product not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        product.delete()

        return Response(
            {
                "message":
                "Product deleted successfully."
            },
            status=status.HTTP_204_NO_CONTENT
        )


# ============================================================
# ADMIN PAYMENTS
# ============================================================

class AdminPaymentsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):

        # ======================================================
        # ADMIN ACCESS CHECK
        # ======================================================

        if not request.user.is_staff and not request.user.is_superuser:

            return Response(
                {
                    "detail":
                    "You do not have permission to access admin payments."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ======================================================
        # SINGLE PAYMENT
        # ======================================================

        if pk:

            try:

                payment = (
                    Payment.objects
                    .select_related(
                        "order",
                        "order__user"
                    )
                    .get(pk=pk)
                )

            except Payment.DoesNotExist:

                return Response(
                    {
                        "detail":
                        "Payment not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                {
                    "id": payment.id,

                    "order_id": (
                        payment.order.id
                        if payment.order
                        else None
                    ),

                    "customer": (
                        payment.order.user.email
                        if payment.order
                        and payment.order.user
                        else None
                    ),

                    "amount": str(
                        payment.amount
                    ),

                    "payment_method":
                    payment.payment_method,

                    "payment_status":
                    payment.payment_status,

                    "paid_at":
                    payment.paid_at,
                },
                status=status.HTTP_200_OK
            )

        # ======================================================
        # ALL PAYMENTS
        # ======================================================

        payments = (
            Payment.objects
            .select_related(
                "order",
                "order__user"
            )
            .order_by("-paid_at")
        )

        data = []

        for payment in payments:

            data.append(
                {
                    "id": payment.id,

                    "order_id": (
                        payment.order.id
                        if payment.order
                        else None
                    ),

                    "customer": (
                        payment.order.user.email
                        if payment.order
                        and payment.order.user
                        else None
                    ),

                    "amount": str(
                        payment.amount
                    ),

                    "payment_method":
                    payment.payment_method,

                    "payment_status":
                    payment.payment_status,

                    "paid_at":
                    payment.paid_at,
                }
            )

        return Response(
            data,
            status=status.HTTP_200_OK
        )


# ============================================================
# ADMIN PENDING PAYMENTS
# ============================================================

class AdminPendingPaymentsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):

        # ======================================================
        # ADMIN ACCESS CHECK
        # ======================================================

        if not request.user.is_staff and not request.user.is_superuser:

            return Response(
                {
                    "detail":
                    "You do not have permission to access pending payments."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ======================================================
        # SINGLE PENDING PAYMENT
        # ======================================================

        if pk:

            try:

                payment = (
                    Payment.objects
                    .select_related(
                        "order",
                        "order__user"
                    )
                    .get(
                        pk=pk,
                        payment_status="pending"
                    )
                )

            except Payment.DoesNotExist:

                return Response(
                    {
                        "detail":
                        "Pending payment not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                {
                    "id": payment.id,

                    "order_id": (
                        payment.order.id
                        if payment.order
                        else None
                    ),

                    "customer": (
                        payment.order.user.email
                        if payment.order
                        and payment.order.user
                        else None
                    ),

                    "amount": str(
                        payment.amount
                    ),

                    "payment_method":
                    payment.payment_method,

                    "payment_status":
                    payment.payment_status,

                    "paid_at":
                    payment.paid_at,
                },
                status=status.HTTP_200_OK
            )

        # ======================================================
        # ALL PENDING PAYMENTS
        # ======================================================

        payments = (
            Payment.objects
            .select_related(
                "order",
                "order__user"
            )
            .filter(
                payment_status="pending"
            )
            .order_by("-paid_at")
        )

        data = []

        for payment in payments:

            data.append(
                {
                    "id": payment.id,

                    "order_id": (
                        payment.order.id
                        if payment.order
                        else None
                    ),

                    "customer": (
                        payment.order.user.email
                        if payment.order
                        and payment.order.user
                        else None
                    ),

                    "amount": str(
                        payment.amount
                    ),

                    "payment_method":
                    payment.payment_method,

                    "payment_status":
                    payment.payment_status,

                    "paid_at":
                    payment.paid_at,
                }
            )

        return Response(
            data,
            status=status.HTTP_200_OK
        )


# ============================================================
# ADMIN CATEGORIES API
# ============================================================

class AdminCategoriesAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):

        # ======================================================
        # ADMIN ACCESS CHECK
        # ======================================================

        if not request.user.is_staff and not request.user.is_superuser:

            return Response(
                {
                    "detail":
                    "You do not have permission to access admin categories."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ======================================================
        # SINGLE CATEGORY
        # ======================================================

        if pk:

            try:

                category = Category.objects.get(
                    pk=pk
                )

            except Category.DoesNotExist:

                return Response(
                    {
                        "detail":
                        "Category not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                {
                    "id": category.id,
                    "name": category.name,
                },
                status=status.HTTP_200_OK
            )

        # ======================================================
        # ALL CATEGORIES
        # ======================================================

        categories = (
            Category.objects
            .all()
            .order_by("name")
        )

        data = []

        for category in categories:

            data.append(
                {
                    "id": category.id,
                    "name": category.name,
                }
            )

        return Response(
            data,
            status=status.HTTP_200_OK
        )