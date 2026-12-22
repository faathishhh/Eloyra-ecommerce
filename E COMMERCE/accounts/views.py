import secrets
from datetime import timedelta
from django.core.mail import EmailMessage, send_mail
from django.conf import settings
from rest_framework.permissions import IsAuthenticated, AllowAny

from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .serializers import RegisterSerializer
from django.db.models import Q ,Sum, Count
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken

from django.http import FileResponse
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from io import BytesIO
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from django.http import FileResponse

from django.conf import settings
from reportlab.lib.utils import ImageReader

from django.contrib.auth import get_user_model
User = get_user_model()






from .models import (
    Address,
    Category,
    Product,
    ProductImage,
    ProductVariant,
    ProductAttribute,
    AttributeValue,
    Inventory,
    StockMovement,
    Cart,
    CartItem,
    Wishlist,
    WishlistItem,
    Order,
    OrderItem,
    OrderStatusHistory,
    Payment,
    PaymentTransaction,
    Shipment,
    ShipmentTracking,
    Coupon,
    CouponUsage,
    Review,
    ProductRating,
    User,
    PasswordResetOTP
)

from .serializers import (
    AddressSerializer,
    AdminUserSerializer,
    CategorySerializer,
    ProductSerializer,
    ProductImageSerializer,
    ProductVariantSerializer,
    ProductAttributeSerializer,
    AttributeValueSerializer,
    InventorySerializer,
    StockMovementSerializer,
    CartSerializer,
    CartItemSerializer,
    WishlistSerializer,
    WishlistItemSerializer,
    OrderSerializer,
    OrderItemSerializer,
    OrderStatusHistorySerializer,
    PaymentSerializer,
    PaymentTransactionSerializer,
    ShipmentSerializer,
    ShipmentTrackingSerializer,
    CouponSerializer,
    CouponUsageSerializer,
    ReviewSerializer,
    ProductRatingSerializer
)



class RegisterAPIView(generics.CreateAPIView):
    serializer_class = RegisterSerializer


class UserAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):

        # ====================================================
        # ONLY ADMIN / STAFF CAN ACCESS USERS
        # ====================================================

        if not request.user.is_staff:
            return Response(
                {
                    "detail": "Only admin can access users."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ====================================================
        # SINGLE USER
        # ====================================================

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

            # -----------------------------------------------
            # USER ORDERS
            # -----------------------------------------------

            orders = Order.objects.filter(
                user=user
            ).order_by("-order_date")

            # -----------------------------------------------
            # TOTAL SPENT
            # -----------------------------------------------

            total_spent = sum(
                order.total_amount
                for order in orders
            )

            # -----------------------------------------------
            # ORDER DATA
            # -----------------------------------------------

            order_data = []

            for order in orders:

                order_data.append(
                    {
                        "id": order.id,
                        "order_date": order.order_date,
                        "status": order.status,
                        "total_amount": order.total_amount,
                    }
                )

            # -----------------------------------------------
            # CUSTOMER DETAILS
            # -----------------------------------------------

            return Response(
                {
                    "id": user.id,
                    "email": user.email,
                    "is_active": user.is_active,
                    "is_staff": user.is_staff,
                    "date_joined": user.date_joined,

                    "order_count": orders.count(),

                    "total_spent": total_spent,

                    "orders": order_data,
                }
            )

        # ====================================================
        # ALL USERS
        # ====================================================

        users = User.objects.all().order_by(
            "-date_joined"
        )

        serializer = AdminUserSerializer(
            users,
            many=True
        )

        return Response(
            serializer.data
        )

class UserExportAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # ====================================================
        # ONLY ADMIN / STAFF CAN EXPORT USERS
        # ====================================================

        if not request.user.is_staff:
            return Response(
                {
                    "detail": "Only admin can export users."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ====================================================
        # GET ALL USERS
        # ====================================================

        users = User.objects.all().order_by("-date_joined")

        # ====================================================
        # CREATE EXCEL WORKBOOK
        # ====================================================

        workbook = Workbook()
        worksheet = workbook.active
        worksheet.title = "Users"

        # ====================================================
        # HEADERS
        # ====================================================

        headers = [
            "User ID",
            "Email",
            "Joined Date",
            "Order Count",
            "Total Spent",
            "Status",
            "Role",
        ]

        worksheet.append(headers)

        # ====================================================
        # HEADER STYLE
        # ====================================================

        header_fill = PatternFill(
            fill_type="solid",
            fgColor="4F46E5"
        )

        header_font = Font(
            bold=True,
            color="FFFFFF"
        )

        header_alignment = Alignment(
            horizontal="center",
            vertical="center"
        )

        for cell in worksheet[1]:
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = header_alignment

        # ====================================================
        # USER DATA
        # ====================================================

        for user in users:

            orders = Order.objects.filter(
                user=user
            )

            order_count = orders.count()

            total_spent = sum(
                order.total_amount
                for order in orders
            )

            status_text = (
                "Active"
                if user.is_active
                else "Inactive"
            )

            role = (
                "Admin"
                if user.is_staff
                else "Customer"
            )

            worksheet.append(
                [
                    user.id,
                    user.email,
                    user.date_joined.strftime("%d %b %Y"),
                    order_count,
                    float(total_spent),
                    status_text,
                    role,
                ]
            )

        # ====================================================
        # FORMAT COLUMNS
        # ====================================================

        column_widths = {
            "A": 12,
            "B": 32,
            "C": 20,
            "D": 15,
            "E": 18,
            "F": 15,
            "G": 15,
        }

        for column, width in column_widths.items():
            worksheet.column_dimensions[column].width = width

        # ====================================================
        # ALIGNMENT
        # ====================================================

        for row in worksheet.iter_rows(
            min_row=2,
            max_row=worksheet.max_row
        ):
            row[0].alignment = Alignment(
                horizontal="center"
            )

            row[2].alignment = Alignment(
                horizontal="center"
            )

            row[3].alignment = Alignment(
                horizontal="center"
            )

            row[4].alignment = Alignment(
                horizontal="right"
            )

            row[5].alignment = Alignment(
                horizontal="center"
            )

            row[6].alignment = Alignment(
                horizontal="center"
            )

        # ====================================================
        # CURRENCY FORMAT
        # ====================================================

        for row in range(2, worksheet.max_row + 1):
            worksheet[f"E{row}"].number_format = '₹#,##0.00'

        # ====================================================
        # FREEZE HEADER
        # ====================================================

        worksheet.freeze_panes = "A2"

        # ====================================================
        # FILTER
        # ====================================================

        worksheet.auto_filter.ref = worksheet.dimensions

        # ====================================================
        # CREATE FILE
        # ====================================================

        output = BytesIO()

        workbook.save(output)

        output.seek(0)

        # ====================================================
        # DOWNLOAD RESPONSE
        # ====================================================

        response = FileResponse(
            output,
            as_attachment=True,
            filename="users.xlsx",
            content_type=(
                "application/vnd.openxmlformats-officedocument."
                "spreadsheetml.sheet"
            )
        )

        return response

class ForgotPasswordAPIView(APIView):

    def post(self, request):

        email = request.data.get("email")

        if not email:
            return Response(
                {"detail": "Email is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(email=email).first()

        if not user:
            return Response(
                {"detail": "No account found with this email."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Delete any old OTP
        PasswordResetOTP.objects.filter(user=user).delete()

        # Generate 6-digit OTP
        otp = str(secrets.randbelow(900000) + 100000)

        # Save OTP for 10 minutes
        PasswordResetOTP.objects.create(
            user=user,
            otp=otp,
            expires_at=timezone.now() + timedelta(minutes=10)
        )

        # Send OTP to user's email
        send_mail(
            subject="My Store - Password Reset OTP",
            message=f"""
Your password reset OTP is:

{otp}

This OTP is valid for 10 minutes.

If you did not request a password reset, please ignore this email.
""",
            from_email=None,
            recipient_list=[user.email],
        )

        return Response(
            {"detail": "OTP sent to your email."},
            status=status.HTTP_200_OK
        )

class VerifyOTPAPIView(APIView):

    def post(self, request):

        email = request.data.get("email")
        otp = request.data.get("otp")

        if not email or not otp:
            return Response(
                {"detail": "Email and OTP are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(email=email).first()

        if not user:
            return Response(
                {"detail": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        reset_otp = PasswordResetOTP.objects.filter(
            user=user,
            is_verified=False
        ).order_by("-created_at").first()

        if not reset_otp:
            return Response(
                {"detail": "No valid OTP found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check whether OTP has expired
        if timezone.now() > reset_otp.expires_at:
            return Response(
                {"detail": "OTP has expired."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check OTP
        if reset_otp.otp != otp:
            return Response(
                {"detail": "Invalid OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # OTP is correct
        reset_otp.is_verified = True
        reset_otp.save()

        return Response(
            {"detail": "OTP verified successfully."},
            status=status.HTTP_200_OK
        )

class ResetPasswordAPIView(APIView):

    def post(self, request):

        email = request.data.get("email")
        new_password = request.data.get("new_password")
        confirm_password = request.data.get("confirm_password")

        if not email or not new_password or not confirm_password:
            return Response(
                {"detail": "Email, new password and confirm password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_password != confirm_password:
            return Response(
                {"detail": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(email=email).first()

        if not user:
            return Response(
                {"detail": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        reset_otp = PasswordResetOTP.objects.filter(
            user=user,
            is_verified=True
        ).order_by("-created_at").first()

        if not reset_otp:
            return Response(
                {"detail": "Please verify the OTP first."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check OTP expiry
        if timezone.now() > reset_otp.expires_at:
            return Response(
                {"detail": "OTP has expired. Please request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Change password
        user.set_password(new_password)
        user.save()

        # Delete used OTP
        reset_otp.delete()

        return Response(
            {"detail": "Password reset successfully."},
            status=status.HTTP_200_OK
        )


class ContactAPIView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []   # visitors aren't logged in; ignores stale tokens

    def post(self, request):
        name = (request.data.get("name") or "").strip()
        email = (request.data.get("email") or "").strip()
        subject = (request.data.get("subject") or "").strip()
        message = (request.data.get("message") or "").strip()

        if not all([name, email, subject, message]):
            return Response(
                {"detail": "All fields are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            mail = EmailMessage(
                subject=f"[Contact Form] {subject}",
                body=f"From: {name} <{email}>\n\n{message}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[settings.CONTACT_RECEIVER_EMAIL],
                reply_to=[email],
            )
            mail.send(fail_silently=False)
        except Exception:
            return Response(
                {"detail": "Could not send your message. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response(
            {"detail": "Message sent successfully."},
            status=status.HTTP_200_OK
        )


class AddressAPIView(APIView):
    permission_classes = [IsAuthenticated]

    # =====================================
    # GET
    # =====================================

    def get(self, request, pk=None):

        # Admin can view any address
        if request.user.is_staff:

            if pk:
                try:
                    address = Address.objects.get(pk=pk)
                except Address.DoesNotExist:
                    return Response(
                        {"detail": "Address not found."},
                        status=status.HTTP_404_NOT_FOUND
                    )

                serializer = AddressSerializer(address)
                return Response(serializer.data)

            addresses = Address.objects.all()

            serializer = AddressSerializer(
                addresses,
                many=True
            )

            return Response(serializer.data)

        # Normal user can only view their own addresses
        if pk:
            try:
                address = Address.objects.get(
                    pk=pk,
                    user=request.user
                )
            except Address.DoesNotExist:
                return Response(
                    {"detail": "Address not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            serializer = AddressSerializer(address)

            return Response(serializer.data)

        addresses = Address.objects.filter(
            user=request.user
        )

        serializer = AddressSerializer(
            addresses,
            many=True
        )

        return Response(serializer.data)

    # =====================================
    # POST
    # =====================================

    def post(self, request):

        serializer = AddressSerializer(
            data=request.data
        )

        if serializer.is_valid():

            address = serializer.save(
                user=request.user
            )

            return Response(
                AddressSerializer(address).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # =====================================
    # PATCH
    # =====================================

    def patch(self, request, pk):

        # Admin can update any address
        if request.user.is_staff:

            try:
                address = Address.objects.get(pk=pk)
            except Address.DoesNotExist:
                return Response(
                    {"detail": "Address not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

        else:

            # Normal user can update only their own address
            try:
                address = Address.objects.get(
                    pk=pk,
                    user=request.user
                )
            except Address.DoesNotExist:
                return Response(
                    {"detail": "Address not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

        serializer = AddressSerializer(
            address,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                serializer.data
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # =====================================
    # DELETE
    # =====================================

    def delete(self, request, pk):

        # Admin can delete any address
        if request.user.is_staff:

            try:
                address = Address.objects.get(pk=pk)
            except Address.DoesNotExist:
                return Response(
                    {"detail": "Address not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

        else:

            # Normal user can delete only their own address
            try:
                address = Address.objects.get(
                    pk=pk,
                    user=request.user
                )
            except Address.DoesNotExist:
                return Response(
                    {"detail": "Address not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

        address.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )




class CategoryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            category = Category.objects.get(pk=pk)
            serializer = CategorySerializer(category)
            return Response(serializer.data)

        categories = Category.objects.all()
        serializer = CategorySerializer(categories, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create categories."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = CategorySerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update categories."},
                status=status.HTTP_403_FORBIDDEN
            )

        category = Category.objects.get(pk=pk)

        serializer = CategorySerializer(
            category,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete categories."},
                status=status.HTTP_403_FORBIDDEN
            )

        category = Category.objects.get(pk=pk)
        category.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)


class ProductImageAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk=None):
        if pk:
            image = ProductImage.objects.get(pk=pk)
            serializer = ProductImageSerializer(image)
            return Response(serializer.data)

        images = ProductImage.objects.all()
        serializer = ProductImageSerializer(images, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can add product images."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ProductImageSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update product images."},
                status=status.HTTP_403_FORBIDDEN
            )

        image = ProductImage.objects.get(pk=pk)

        serializer = ProductImageSerializer(
            image,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete product images."},
                status=status.HTTP_403_FORBIDDEN
            )

        image = ProductImage.objects.get(pk=pk)
        image.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

class ProductVariantAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            variant = ProductVariant.objects.get(pk=pk)
            serializer = ProductVariantSerializer(variant)
            return Response(serializer.data)

        variants = ProductVariant.objects.all()
        serializer = ProductVariantSerializer(variants, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create product variants."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ProductVariantSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update product variants."},
                status=status.HTTP_403_FORBIDDEN
            )

        variant = ProductVariant.objects.get(pk=pk)

        serializer = ProductVariantSerializer(
            variant,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete product variants."},
                status=status.HTTP_403_FORBIDDEN
            )

        variant = ProductVariant.objects.get(pk=pk)
        variant.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)


class ProductAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk=None):

        # ==============================
        # GET SINGLE PRODUCT
        # ==============================

        if pk:
            product = Product.objects.get(pk=pk)

            serializer = ProductSerializer(product)

            return Response(serializer.data)

        # ==============================
        # GET ALL PRODUCTS
        # ==============================

        products = Product.objects.all()

        # ==============================
        # SEARCH
        # ==============================

        search = request.query_params.get("search")

        if search:
            products = products.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search)
            )

        # ==============================
        # CATEGORY FILTER
        # ==============================

        categories = request.query_params.getlist("category")

        if categories:
            products = products.filter(
                category_id__in=categories
            )

        # ==============================
        # MINIMUM PRICE FILTER
        # ==============================

        min_price = request.query_params.get("min_price")

        if min_price:
            products = products.filter(
                price__gte=min_price
            )

        # ==============================
        # MAXIMUM PRICE FILTER
        # ==============================

        max_price = request.query_params.get("max_price")

        if max_price:
            products = products.filter(
                price__lte=max_price
            )

        # ==============================
        # SORTING
        # ==============================

        ordering = request.query_params.get("ordering")

        if ordering in [
            "price",
            "-price",
            "name",
            "-name"
        ]:
            products = products.order_by(ordering)

        # ==============================
        # RETURN ALL PRODUCTS
        # ==============================

        serializer = ProductSerializer(
            products,
            many=True
        )

        return Response(serializer.data)

    # ==============================
    # CREATE PRODUCT
    # ==============================

    def post(self, request):

        if not request.user.is_staff:
            return Response(
                {
                    "detail":
                    "Only admins can create products."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ProductSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # ==============================
    # UPDATE PRODUCT
    # ==============================

    def patch(self, request, pk):

        if not request.user.is_staff:
            return Response(
                {
                    "detail":
                    "Only admins can update products."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        product = Product.objects.get(pk=pk)

        serializer = ProductSerializer(
            product,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # ==============================
    # DELETE PRODUCT
    # ==============================

    def delete(self, request, pk):

        if not request.user.is_staff:
            return Response(
                {
                    "detail":
                    "Only admins can delete products."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        product = Product.objects.get(pk=pk)

        product.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )

    
class ProductAttributeAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            attribute = ProductAttribute.objects.get(pk=pk)
            serializer = ProductAttributeSerializer(attribute)
            return Response(serializer.data)

        attributes = ProductAttribute.objects.all()
        serializer = ProductAttributeSerializer(attributes, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create product attributes."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ProductAttributeSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update product attributes."},
                status=status.HTTP_403_FORBIDDEN
            )

        attribute = ProductAttribute.objects.get(pk=pk)

        serializer = ProductAttributeSerializer(
            attribute,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete product attributes."},
                status=status.HTTP_403_FORBIDDEN
            )

        attribute = ProductAttribute.objects.get(pk=pk)
        attribute.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)


class AttributeValueAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            value = AttributeValue.objects.get(pk=pk)
            serializer = AttributeValueSerializer(value)
            return Response(serializer.data)

        values = AttributeValue.objects.all()
        serializer = AttributeValueSerializer(values, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create attribute values."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AttributeValueSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update attribute values."},
                status=status.HTTP_403_FORBIDDEN
            )

        value = AttributeValue.objects.get(pk=pk)

        serializer = AttributeValueSerializer(
            value,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete attribute values."},
                status=status.HTTP_403_FORBIDDEN
            )

        value = AttributeValue.objects.get(pk=pk)
        value.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

    
class InventoryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            inventory = Inventory.objects.get(pk=pk)
            serializer = InventorySerializer(inventory)
            return Response(serializer.data)

        inventories = Inventory.objects.all()
        serializer = InventorySerializer(inventories, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create inventory."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = InventorySerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update inventory."},
                status=status.HTTP_403_FORBIDDEN
            )

        inventory = Inventory.objects.get(pk=pk)

        serializer = InventorySerializer(
            inventory,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete inventory."},
                status=status.HTTP_403_FORBIDDEN
            )

        inventory = Inventory.objects.get(pk=pk)
        inventory.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)


class StockMovementAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            movement = StockMovement.objects.get(pk=pk)
            serializer = StockMovementSerializer(movement)
            return Response(serializer.data)

        movements = StockMovement.objects.all()
        serializer = StockMovementSerializer(movements, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create stock movements."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = StockMovementSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update stock movements."},
                status=status.HTTP_403_FORBIDDEN
            )

        movement = StockMovement.objects.get(pk=pk)

        serializer = StockMovementSerializer(
            movement,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete stock movements."},
                status=status.HTTP_403_FORBIDDEN
            )

        movement = StockMovement.objects.get(pk=pk)
        movement.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

    
class CartAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            cart = Cart.objects.get(pk=pk, user=request.user)
            serializer = CartSerializer(cart)
            return Response(serializer.data)

        carts = Cart.objects.filter(user=request.user)
        serializer = CartSerializer(carts, many=True)
        return Response(serializer.data)
    def post(self, request):
        cart = Cart.objects.create(user=request.user)

        serializer = CartSerializer(cart)

        return Response(
        serializer.data,
        status=status.HTTP_201_CREATED
    )

    def patch(self, request, pk):
        cart = Cart.objects.get(pk=pk, user=request.user)

        serializer = CartSerializer(
            cart,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        cart = Cart.objects.get(pk=pk, user=request.user)
        cart.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class CartItemAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            item = CartItem.objects.get(pk=pk,cart__user=request.user )
            serializer = CartItemSerializer(item)
            return Response(serializer.data)

        items = CartItem.objects.filter(cart__user=request.user)
        serializer = CartItemSerializer(items, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = CartItemSerializer(data=request.data)

        if serializer.is_valid():
            item = serializer.save()

            if item.cart.user != request.user:
                item.delete()
                return Response(
                    {
                        "detail": "You cannot create an item for another user's cart."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        item = CartItem.objects.get(pk=pk,cart__user=request.user)

        serializer = CartItemSerializer(item,data=request.data,partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        item = CartItem.objects.get(
            pk=pk,
            cart__user=request.user
        )

        item.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )
    

class WishlistAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            wishlist = Wishlist.objects.get(
                pk=pk,
                user=request.user
            )
            serializer = WishlistSerializer(wishlist)
            return Response(serializer.data)

        wishlists = Wishlist.objects.filter(user=request.user)
        serializer = WishlistSerializer(wishlists, many=True)
        return Response(serializer.data)

    def post(self, request):
        wishlist = Wishlist.objects.create(user=request.user)

        serializer = WishlistSerializer(wishlist)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    def patch(self, request, pk):
        wishlist = Wishlist.objects.get(
            pk=pk,
            user=request.user
        )

        serializer = WishlistSerializer(
            wishlist,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        wishlist = Wishlist.objects.get(
            pk=pk,
            user=request.user
        )

        wishlist.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )

    

class WishlistItemAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            item = WishlistItem.objects.get(
                pk=pk,
                wishlist__user=request.user
            )
            serializer = WishlistItemSerializer(item)
            return Response(serializer.data)

        items = WishlistItem.objects.filter(
            wishlist__user=request.user
        )
        serializer = WishlistItemSerializer(items, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = WishlistItemSerializer(data=request.data)

        if serializer.is_valid():
            item = serializer.save()

            if item.wishlist.user != request.user:
                item.delete()
                return Response(
                    {
                        "detail": "You cannot create an item for another user's wishlist."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        item = WishlistItem.objects.get(
            pk=pk,
            wishlist__user=request.user
        )

        serializer = WishlistItemSerializer(
            item,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        item = WishlistItem.objects.get(
            pk=pk,
            wishlist__user=request.user
        )

        item.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class OrderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    # =====================================
    # GET ORDERS
    # =====================================

    def get(self, request, pk=None):

        # =====================================
        # ADMIN
        # =====================================

        if request.user.is_staff:

            # -----------------------------
            # Get single order
            # -----------------------------

            if pk:

                order = Order.objects.get(
                    pk=pk
                )

                serializer = OrderSerializer(
                    order
                )

                return Response(
                    serializer.data
                )

            # -----------------------------
            # Get all orders
            # -----------------------------

            orders = Order.objects.all().order_by(
                "-order_date"
            )

            serializer = OrderSerializer(
                orders,
                many=True
            )

            return Response(
                serializer.data
            )

        # =====================================
        # NORMAL USER
        # =====================================

        # -----------------------------
        # Get single user's order
        # -----------------------------

        if pk:

            order = Order.objects.get(
                pk=pk,
                user=request.user
            )

            serializer = OrderSerializer(
                order
            )

            return Response(
                serializer.data
            )

        # -----------------------------
        # Get user's orders
        # -----------------------------

        orders = Order.objects.filter(
            user=request.user
        ).order_by(
            "-order_date"
        )

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(
            serializer.data
        )

    # =====================================
    # CREATE ORDER
    # =====================================

    def post(self, request):

        # -----------------------------------
        # 1. Get user's cart
        # -----------------------------------

        cart = Cart.objects.filter(
            user=request.user
        ).first()

        if not cart:
            return Response(
                {
                    "detail": "Cart not found."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        cart_items = CartItem.objects.filter(
            cart=cart
        )

        if not cart_items.exists():
            return Response(
                {
                    "detail": "Your cart is empty."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------------
        # 2. Get selected address
        # -----------------------------------

        address_id = request.data.get(
            "address_id"
        )

        if not address_id:
            return Response(
                {
                    "detail": (
                        "Delivery address is required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            address = Address.objects.get(
                id=address_id,
                user=request.user
            )

        except Address.DoesNotExist:

            return Response(
                {
                    "detail": (
                        "Invalid delivery address."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------------
        # 3. Calculate subtotal
        # -----------------------------------

        subtotal = 0

        for item in cart_items:

            inventory = Inventory.objects.filter(
                variant=item.variant
            ).first()

            if not inventory:

                return Response(
                    {
                        "detail": (
                            f"No inventory found "
                            f"for variant "
                            f"{item.variant.id}."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if (
                inventory.stock_quantity
                < item.quantity
            ):

                return Response(
                    {
                        "detail": (
                            f"Insufficient stock "
                            f"for variant "
                            f"{item.variant.id}."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            subtotal += (
                item.variant.product.price
                * item.quantity
            )

        # -----------------------------------
        # 4. Shipping
        # -----------------------------------

        FREE_SHIPPING_LIMIT = 500
        SHIPPING_CHARGE = 50

        if subtotal >= FREE_SHIPPING_LIMIT:
            shipping = 0
        else:
            shipping = SHIPPING_CHARGE

        # -----------------------------------
        # 5. Coupon
        # -----------------------------------

        coupon = None
        discount = 0

        coupon_code = request.data.get(
            "coupon_code"
        )

        if coupon_code:

            coupon = Coupon.objects.filter(
                code=coupon_code,
                is_active=True
            ).first()

            if not coupon:

                return Response(
                    {
                        "detail": (
                            "Invalid or inactive "
                            "coupon."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if coupon.expiry_date < timezone.now():

                return Response(
                    {
                        "detail": (
                            "Coupon has expired."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            already_used = (
                CouponUsage.objects.filter(
                    coupon=coupon,
                    user=request.user
                ).exists()
            )

            if already_used:

                return Response(
                    {
                        "detail": (
                            "You have already used "
                            "this coupon."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            discount = (
                subtotal
                * coupon.discount_percentage
                / 100
            )

        # -----------------------------------
        # 6. Final total
        # -----------------------------------

        total_amount = (
            subtotal
            + shipping
            - discount
        )

        # -----------------------------------
        # 7. Create order
        # -----------------------------------

        with transaction.atomic():

            order = Order.objects.create(
                user=request.user,
                address=address,
                total_amount=total_amount,
                status="pending"
            )

            # -----------------------------------
            # 8. Create order items
            # -----------------------------------

            for item in cart_items:

                OrderItem.objects.create(
                    order=order,
                    variant=item.variant,
                    quantity=item.quantity,
                    price=item.variant.product.price
                )

                inventory = Inventory.objects.get(
                    variant=item.variant
                )

                inventory.stock_quantity -= (
                    item.quantity
                )

                inventory.save()

            # -----------------------------------
            # 9. Save coupon usage
            # -----------------------------------

            if coupon:

                CouponUsage.objects.create(
                    coupon=coupon,
                    user=request.user,
                    order=order
                )

            # -----------------------------------
            # 10. Clear cart
            # -----------------------------------

            cart_items.delete()

        # -----------------------------------
        # 11. Return order
        # -----------------------------------

        serializer = OrderSerializer(
            order
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    # =====================================
    # UPDATE ORDER STATUS
    # =====================================

    def patch(self, request, pk):

        try:

            order = Order.objects.get(
                pk=pk
            )

        except Order.DoesNotExist:

            return Response(
                {
                    "detail": "Order not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # -----------------------------------
        # Admin only
        # -----------------------------------

        if not request.user.is_staff:

            return Response(
                {
                    "detail": (
                        "Only admin can update "
                        "order status."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # -----------------------------------
        # Status required
        # -----------------------------------

        if "status" not in request.data:

            return Response(
                {
                    "detail": "Status is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------------
        # Update status
        # -----------------------------------

        order.status = request.data["status"]

        order.save()

        serializer = OrderSerializer(
            order
        )

        return Response(
            serializer.data
        )

    # =====================================
    # DELETE ORDER
    # =====================================

    def delete(self, request, pk):

        try:

            order = Order.objects.get(
                pk=pk,
                user=request.user
            )

        except Order.DoesNotExist:

            return Response(
                {
                    "detail": "Order not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        order.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class OrderExportAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # ====================================================
        # ONLY ADMIN / STAFF CAN EXPORT ORDERS
        # ====================================================

        if not request.user.is_staff:
            return Response(
                {
                    "detail": "Only admin can export orders."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # ====================================================
        # GET ALL ORDERS
        # ====================================================

        orders = Order.objects.select_related(
            "user"
        ).all().order_by(
            "-order_date"
        )

        # ====================================================
        # CREATE EXCEL WORKBOOK
        # ====================================================

        workbook = Workbook()

        worksheet = workbook.active

        worksheet.title = "Orders"

        # ====================================================
        # HEADERS
        # ====================================================

        headers = [
            "Order ID",
            "Customer Email",
            "Order Date",
            "Status",
            "Total Amount",
        ]

        worksheet.append(headers)

        # ====================================================
        # HEADER STYLE
        # ====================================================

        header_fill = PatternFill(
            fill_type="solid",
            fgColor="4F46E5"
        )

        header_font = Font(
            bold=True,
            color="FFFFFF"
        )

        header_alignment = Alignment(
            horizontal="center",
            vertical="center"
        )

        for cell in worksheet[1]:

            cell.fill = header_fill

            cell.font = header_font

            cell.alignment = header_alignment

        # ====================================================
        # ORDER DATA
        # ====================================================

        for order in orders:

            worksheet.append(
                [
                    order.id,
                    order.user.email if order.user else "-",
                    order.order_date.strftime(
                        "%d %b %Y %I:%M %p"
                    ),
                    order.status.capitalize(),
                    float(order.total_amount),
                ]
            )

        # ====================================================
        # COLUMN WIDTHS
        # ====================================================

        column_widths = {
            "A": 14,
            "B": 32,
            "C": 25,
            "D": 18,
            "E": 20,
        }

        for column, width in column_widths.items():

            worksheet.column_dimensions[
                column
            ].width = width

        # ====================================================
        # ALIGNMENT
        # ====================================================

        for row in worksheet.iter_rows(
            min_row=2,
            max_row=worksheet.max_row
        ):

            row[0].alignment = Alignment(
                horizontal="center"
            )

            row[2].alignment = Alignment(
                horizontal="center"
            )

            row[3].alignment = Alignment(
                horizontal="center"
            )

            row[4].alignment = Alignment(
                horizontal="right"
            )

        # ====================================================
        # CURRENCY FORMAT
        # ====================================================

        for row in range(
            2,
            worksheet.max_row + 1
        ):

            worksheet[
                f"E{row}"
            ].number_format = '₹#,##0.00'

        # ====================================================
        # FREEZE HEADER
        # ====================================================

        worksheet.freeze_panes = "A2"

        # ====================================================
        # FILTER
        # ====================================================

        worksheet.auto_filter.ref = (
            worksheet.dimensions
        )

        # ====================================================
        # CREATE FILE
        # ====================================================

        output = BytesIO()

        workbook.save(output)

        output.seek(0)

        # ====================================================
        # DOWNLOAD RESPONSE
        # ====================================================

        response = FileResponse(
            output,
            as_attachment=True,
            filename="orders.xlsx",
            content_type=(
                "application/vnd.openxmlformats-officedocument."
                "spreadsheetml.sheet"
            )
        )

        return response


class InvoiceAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        try:
            if request.user.is_staff:
                order = Order.objects.get(pk=pk)
            else:
                order = Order.objects.get(
                    pk=pk,
                    user=request.user
                )

        except Order.DoesNotExist:
            return Response(
                {"detail": "Order not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        order_items = OrderItem.objects.filter(
            order=order
        ).select_related(
            "variant",
            "variant__product"
        )

        buffer = BytesIO()

        pdf = canvas.Canvas(
            buffer,
            pagesize=A4
        )

        width, height = A4

        # =====================================================
        # COMPANY DETAILS
        # =====================================================

        COMPANY_NAME = "SPEEDINE"

        COMPANY_ADDRESS_1 = ""
        COMPANY_ADDRESS_2 = "MALAPPURAM, KERALA - 676305"
        COMPANY_PHONE = "Phone: 8921394993"
        COMPANY_EMAIL = "Email: speedine@gmail.com"

        # =====================================================
        # HEADER
        # =====================================================

        # -----------------------------------------------------
        # LOGO
        # -----------------------------------------------------

        logo_path = settings.MEDIA_ROOT / "logo.png"

        if logo_path.exists():

            logo = ImageReader(
                str(logo_path)
            )

            pdf.drawImage(
                logo,
                25 * mm,
                height - 38 * mm,
                width=32 * mm,
                height=18 * mm,
                preserveAspectRatio=True,
                mask="auto"
            )

        # -----------------------------------------------------
        # COMPANY NAME
        # -----------------------------------------------------

        pdf.setFont(
            "Helvetica-Bold",
            18
        )

        pdf.drawString(
            65 * mm,
            height - 23 * mm,
            COMPANY_NAME
        )

        # -----------------------------------------------------
        # COMPANY ADDRESS
        # -----------------------------------------------------

        pdf.setFont(
            "Helvetica",
            8
        )

        pdf.drawString(
            65 * mm,
            height - 29 * mm,
            COMPANY_ADDRESS_1
        )

        pdf.drawString(
            65 * mm,
            height - 34 * mm,
            COMPANY_ADDRESS_2
        )

        pdf.drawString(
            65 * mm,
            height - 39 * mm,
            COMPANY_PHONE
        )

        pdf.drawString(
            65 * mm,
            height - 44 * mm,
            COMPANY_EMAIL
        )

        # -----------------------------------------------------
        # INVOICE TITLE
        # -----------------------------------------------------

        pdf.setFont(
            "Helvetica-Bold",
            10
        )

        pdf.drawString(
            25 * mm,
            height - 53 * mm,
            "INVOICE"
        )

        # -----------------------------------------------------
        # INVOICE INFORMATION
        # -----------------------------------------------------

        pdf.setFont(
            "Helvetica-Bold",
            10
        )

        pdf.drawRightString(
            width - 25 * mm,
            height - 25 * mm,
            f"Invoice #{order.id}"
        )

        pdf.setFont(
            "Helvetica",
            9
        )

        pdf.drawRightString(
            width - 25 * mm,
            height - 32 * mm,
            f"Order #{order.id}"
        )

        pdf.drawRightString(
            width - 25 * mm,
            height - 38 * mm,
            order.order_date.strftime("%d %b %Y")
        )

        # =====================================================
        # HEADER LINE
        # =====================================================

        pdf.setStrokeColor(
            colors.grey
        )

        pdf.line(
            25 * mm,
            height - 58 * mm,
            width - 25 * mm,
            height - 58 * mm
        )

        # =====================================================
        # CUSTOMER INFORMATION
        # =====================================================

        y = height - 73 * mm

        pdf.setFont(
            "Helvetica-Bold",
            11
        )

        pdf.drawString(
            25 * mm,
            y,
            "Customer Details"
        )

        pdf.setFont(
            "Helvetica",
            9
        )

        y -= 7 * mm

        pdf.drawString(
            25 * mm,
            y,
            f"Email: {order.user.email}"
        )

        y -= 5 * mm

        pdf.drawString(
            25 * mm,
            y,
            f"User ID: {order.user.id}"
        )

        # =====================================================
        # DELIVERY ADDRESS
        # =====================================================

        address_x = 110 * mm

        address_y = height - 73 * mm

        pdf.setFont(
            "Helvetica-Bold",
            11
        )

        pdf.drawString(
            address_x,
            address_y,
            "Delivery Address"
        )

        pdf.setFont(
            "Helvetica",
            9
        )

        if order.address:

            address_y -= 7 * mm

            pdf.drawString(
                address_x,
                address_y,
                order.address.full_name
            )

            address_y -= 5 * mm

            pdf.drawString(
                address_x,
                address_y,
                order.address.address_line
            )

            address_y -= 5 * mm

            pdf.drawString(
                address_x,
                address_y,
                f"{order.address.city}, {order.address.state}"
            )

            address_y -= 5 * mm

            pdf.drawString(
                address_x,
                address_y,
                f"{order.address.pincode}, {order.address.country}"
            )

            address_y -= 5 * mm

            pdf.drawString(
                address_x,
                address_y,
                f"Phone: {order.address.phone}"
            )

        # =====================================================
        # ORDER ITEMS TABLE
        # =====================================================

        y = height - 113 * mm

        # Table header background

        pdf.setFillColor(
            colors.HexColor("#f1f5f9")
        )

        pdf.rect(
            20 * mm,
            y - 8 * mm,
            width - 40 * mm,
            8 * mm,
            fill=1,
            stroke=0
        )

        pdf.setFillColor(
            colors.black
        )

        pdf.setFont(
            "Helvetica-Bold",
            9
        )

        pdf.drawString(
            23 * mm,
            y - 5 * mm,
            "Product"
        )

        pdf.drawString(
            105 * mm,
            y - 5 * mm,
            "SKU"
        )

        pdf.drawString(
            135 * mm,
            y - 5 * mm,
            "Qty"
        )

        pdf.drawString(
            150 * mm,
            y - 5 * mm,
            "Price"
        )

        pdf.drawString(
            175 * mm,
            y - 5 * mm,
            "Total"
        )

        y -= 15 * mm

        pdf.setFont(
            "Helvetica",
            9
        )

        subtotal = 0

        for item in order_items:

            product_name = item.variant.product.name

            sku = item.variant.sku

            quantity = item.quantity

            price = item.price

            line_total = price * quantity

            subtotal += line_total

            # Keep long product names from overflowing

            if len(product_name) > 35:

                product_name = (
                    product_name[:32] + "..."
                )

            pdf.drawString(
                23 * mm,
                y,
                product_name
            )

            pdf.drawString(
                105 * mm,
                y,
                sku
            )

            pdf.drawString(
                137 * mm,
                y,
                str(quantity)
            )

            pdf.drawRightString(
                168 * mm,
                y,
                f"Rs. {price:.2f}"
            )

            pdf.drawRightString(
                195 * mm,
                y,
                f"Rs. {line_total:.2f}"
            )

            y -= 8 * mm

            # New page if necessary

            if y < 45 * mm:

                pdf.showPage()

                y = height - 25 * mm

                pdf.setFont(
                    "Helvetica",
                    9
                )

        # =====================================================
        # TOTAL SECTION
        # =====================================================

        y -= 5 * mm

        pdf.line(
            120 * mm,
            y,
            195 * mm,
            y
        )

        y -= 8 * mm

        pdf.setFont(
            "Helvetica",
            10
        )

        pdf.drawString(
            125 * mm,
            y,
            "Subtotal:"
        )

        pdf.drawRightString(
            195 * mm,
            y,
            f"Rs. {subtotal:.2f}"
        )

        # =====================================================
        # SHIPPING
        # =====================================================

        y -= 7 * mm

        shipping = (
            order.total_amount - subtotal
        )

        if shipping < 0:

            shipping = 0

        pdf.drawString(
            125 * mm,
            y,
            "Shipping:"
        )

        pdf.drawRightString(
            195 * mm,
            y,
            f"Rs. {shipping:.2f}"
        )

        # =====================================================
        # GRAND TOTAL
        # =====================================================

        y -= 9 * mm

        pdf.setFont(
            "Helvetica-Bold",
            12
        )

        pdf.drawString(
            125 * mm,
            y,
            "Grand Total:"
        )

        pdf.drawRightString(
            195 * mm,
            y,
            f"Rs. {order.total_amount:.2f}"
        )

        # =====================================================
        # ORDER STATUS
        # =====================================================

        y -= 15 * mm

        pdf.setFont(
            "Helvetica",
            9
        )

        pdf.drawString(
            25 * mm,
            y,
            f"Order Status: {order.status.title()}"
        )

        # =====================================================
        # FOOTER
        # =====================================================

        pdf.setFont(
            "Helvetica",
            8
        )

        pdf.setFillColor(
            colors.grey
        )

        pdf.drawCentredString(
            width / 2,
            15 * mm,
            "Thank you for shopping with us!"
        )

        pdf.save()

        buffer.seek(0)

        return FileResponse(
            buffer,
            as_attachment=True,
            filename=f"invoice_{order.id}.pdf",
            content_type="application/pdf"
        )


    
class OrderItemAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            item = OrderItem.objects.get(
                pk=pk,
                order__user=request.user
            )
            serializer = OrderItemSerializer(item)
            return Response(serializer.data)

        items = OrderItem.objects.filter(
            order__user=request.user
        )
        serializer = OrderItemSerializer(items, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = OrderItemSerializer(data=request.data)

        if serializer.is_valid():
            item = serializer.save()

            if item.order.user != request.user:
                item.delete()
                return Response(
                    {"detail": "You cannot create an item for another user's order."},
                    status=status.HTTP_403_FORBIDDEN
                )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        item = OrderItem.objects.get(
            pk=pk,
            order__user=request.user
        )

        serializer = OrderItemSerializer(
            item,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        item = OrderItem.objects.get(
            pk=pk,
            order__user=request.user
        )

        item.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )
    

class OrderStatusHistoryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            history = OrderStatusHistory.objects.get(
                pk=pk,
                order__user=request.user
            )
            serializer = OrderStatusHistorySerializer(history)
            return Response(serializer.data)

        histories = OrderStatusHistory.objects.filter(
            order__user=request.user
        )
        serializer = OrderStatusHistorySerializer(histories, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = OrderStatusHistorySerializer(data=request.data)

        if serializer.is_valid():
            history = serializer.save()

            if history.order.user != request.user:
                history.delete()
                return Response(
                    {
                        "detail": "You cannot create history for another user's order."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        history = OrderStatusHistory.objects.get(
            pk=pk,
            order__user=request.user
        )

        serializer = OrderStatusHistorySerializer(
            history,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        history = OrderStatusHistory.objects.get(
            pk=pk,
            order__user=request.user
        )

        history.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )
    

    
    
class PaymentAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):

        # ==========================================
        # SINGLE PAYMENT
        # ==========================================

        if pk:

            try:
                if request.user.is_staff:
                    payment = Payment.objects.get(pk=pk)
                else:
                    payment = Payment.objects.get(
                        pk=pk,
                        order__user=request.user
                    )

            except Payment.DoesNotExist:
                return Response(
                    {"detail": "Payment not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            serializer = PaymentSerializer(payment)

            return Response(serializer.data)

        # ==========================================
        # ALL PAYMENTS
        # ==========================================

        if request.user.is_staff:
            payments = Payment.objects.select_related(
                "order",
                "order__user"
            ).all().order_by("-id")

        else:
            payments = Payment.objects.filter(
                order__user=request.user
            ).select_related(
                "order"
            ).order_by("-id")

        serializer = PaymentSerializer(
            payments,
            many=True
        )

        return Response(serializer.data)

    # ==========================================
    # CREATE PAYMENT
    # ==========================================

    def post(self, request):

        serializer = PaymentSerializer(
            data=request.data
        )

        if serializer.is_valid():

            payment = serializer.save()

            return Response(
                PaymentSerializer(payment).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # ==========================================
    # UPDATE PAYMENT
    # ==========================================

    def patch(self, request, pk):

        try:
            if request.user.is_staff:
                payment = Payment.objects.get(pk=pk)
            else:
                payment = Payment.objects.get(
                    pk=pk,
                    order__user=request.user
                )

        except Payment.DoesNotExist:
            return Response(
                {"detail": "Payment not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PaymentSerializer(
            payment,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            payment = serializer.save()

            return Response(
                PaymentSerializer(payment).data
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # ==========================================
    # DELETE PAYMENT
    # ==========================================

    def delete(self, request, pk):

        if not request.user.is_staff:
            return Response(
                {
                    "detail":
                    "Only admin can delete payments."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            payment = Payment.objects.get(pk=pk)

        except Payment.DoesNotExist:
            return Response(
                {"detail": "Payment not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        payment.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class PaymentTransactionAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            transaction = PaymentTransaction.objects.filter(
                pk=pk
            ).first()

            if not transaction:
                return Response(
                    {"detail": "Payment transaction not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            if (
                transaction.payment.order.user != request.user
                and not request.user.is_staff
            ):
                return Response(
                    {
                        "detail": "You cannot view another user's payment transaction."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            serializer = PaymentTransactionSerializer(transaction)
            return Response(serializer.data)

        if request.user.is_staff:
            transactions = PaymentTransaction.objects.all()
        else:
            transactions = PaymentTransaction.objects.filter(
                payment__order__user=request.user
            )

        serializer = PaymentTransactionSerializer(
            transactions,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):
        serializer = PaymentTransactionSerializer(
            data=request.data
        )

        if serializer.is_valid():
            payment = serializer.validated_data["payment"]

            if (
                payment.order.user != request.user
                and not request.user.is_staff
            ):
                return Response(
                    {
                        "detail": "You cannot create a transaction for another user's payment."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            transaction = serializer.save(
                amount=payment.amount
            )

            return Response(
                PaymentTransactionSerializer(transaction).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        transaction = PaymentTransaction.objects.filter(
            pk=pk
        ).first()

        if not transaction:
            return Response(
                {"detail": "Payment transaction not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if (
            transaction.payment.order.user != request.user
            and not request.user.is_staff
        ):
            return Response(
                {
                    "detail": "You cannot update another user's payment transaction."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = PaymentTransactionSerializer(
            transaction,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        transaction = PaymentTransaction.objects.filter(
            pk=pk
        ).first()

        if not transaction:
            return Response(
                {"detail": "Payment transaction not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if (
            transaction.payment.order.user != request.user
            and not request.user.is_staff
        ):
            return Response(
                {
                    "detail": "You cannot delete another user's payment transaction."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        transaction.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )

    
class ShipmentAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            shipment = Shipment.objects.get(
                pk=pk,
                order__user=request.user
            )

            serializer = ShipmentSerializer(shipment)

            return Response(serializer.data)

        shipments = Shipment.objects.filter(
            order__user=request.user
        )

        serializer = ShipmentSerializer(
            shipments,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admin can create shipment."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ShipmentSerializer(data=request.data)

        if serializer.is_valid():
            order = serializer.validated_data["order"]

            if order.status != "confirmed":
                return Response(
                    {
                        "detail": "Shipment can only be created for a confirmed order."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if Shipment.objects.filter(order=order).exists():
                return Response(
                    {
                        "detail": "Shipment already exists for this order."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            shipment = serializer.save()

            return Response(
                ShipmentSerializer(shipment).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admin can update shipment."},
                status=status.HTTP_403_FORBIDDEN
            )

        shipment = Shipment.objects.get(pk=pk)

        if "shipment_status" not in request.data:
            return Response(
                {"detail": "Shipment status is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        new_status = request.data["shipment_status"]

        if new_status not in ["pending", "shipped", "delivered", "cancelled"]:
            return Response(
                {"detail": "Invalid shipment status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            shipment.shipment_status = new_status

            if new_status == "shipped":
                shipment.shipped_at = timezone.now()

            elif new_status == "delivered":
                shipment.delivered_at = timezone.now()

                shipment.order.status = "delivered"
                shipment.order.save()

            elif new_status == "cancelled":
                shipment.order.status = "cancelled"
                shipment.order.save()

            shipment.save()

        serializer = ShipmentSerializer(shipment)

        return Response(serializer.data)

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admin can delete shipment."},
                status=status.HTTP_403_FORBIDDEN
            )

        shipment = Shipment.objects.get(pk=pk)
        shipment.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class ShipmentTrackingAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            tracking = ShipmentTracking.objects.filter(
                pk=pk
            ).first()

            if not tracking:
                return Response(
                    {"detail": "Shipment tracking not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            if tracking.shipment.order.user != request.user and not request.user.is_staff:
                return Response(
                    {
                        "detail": "You cannot view another user's shipment tracking."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            serializer = ShipmentTrackingSerializer(tracking)
            return Response(serializer.data)

        tracking = ShipmentTracking.objects.filter(
            shipment__order__user=request.user
        )

        if request.user.is_staff:
            tracking = ShipmentTracking.objects.all()

        serializer = ShipmentTrackingSerializer(
            tracking,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):
        serializer = ShipmentTrackingSerializer(
            data=request.data
        )

        if serializer.is_valid():
            shipment = serializer.validated_data["shipment"]

            if shipment.order.user != request.user and not request.user.is_staff:
                return Response(
                    {
                        "detail": "You cannot create tracking for another user's shipment."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            tracking = serializer.save()

            return Response(
                ShipmentTrackingSerializer(tracking).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        tracking = ShipmentTracking.objects.filter(
            pk=pk
        ).first()

        if not tracking:
            return Response(
                {"detail": "Shipment tracking not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if tracking.shipment.order.user != request.user and not request.user.is_staff:
            return Response(
                {
                    "detail": "You cannot update another user's shipment tracking."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ShipmentTrackingSerializer(
            tracking,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        tracking = ShipmentTracking.objects.filter(
            pk=pk
        ).first()

        if not tracking:
            return Response(
                {"detail": "Shipment tracking not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if tracking.shipment.order.user != request.user and not request.user.is_staff:
            return Response(
                {
                    "detail": "You cannot delete another user's shipment tracking."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        tracking.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )

class CouponAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            coupon = Coupon.objects.get(pk=pk)
            serializer = CouponSerializer(coupon)
            return Response(serializer.data)

        coupons = Coupon.objects.all()
        serializer = CouponSerializer(coupons, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create coupons."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = CouponSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update coupons."},
                status=status.HTTP_403_FORBIDDEN
            )

        coupon = Coupon.objects.get(pk=pk)

        serializer = CouponSerializer(
            coupon,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete coupons."},
                status=status.HTTP_403_FORBIDDEN
            )

        coupon = Coupon.objects.get(pk=pk)
        coupon.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

    
class CouponUsageAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            usage = CouponUsage.objects.get(
                pk=pk,
                user=request.user
            )
            serializer = CouponUsageSerializer(usage)
            return Response(serializer.data)

        usages = CouponUsage.objects.filter(
            user=request.user
        )
        serializer = CouponUsageSerializer(usages, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = CouponUsageSerializer(data=request.data)

        if serializer.is_valid():
            usage = serializer.save()

            if usage.user != request.user:
                usage.delete()
                return Response(
                    {
                        "detail": "You cannot create coupon usage for another user."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        usage = CouponUsage.objects.get(
            pk=pk,
            user=request.user
        )

        serializer = CouponUsageSerializer(
            usage,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        usage = CouponUsage.objects.get(
            pk=pk,
            user=request.user
        )

        usage.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )

    
class ReviewAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if pk:
            review = Review.objects.get(pk=pk)

            serializer = ReviewSerializer(review)

            return Response(serializer.data)

        product_id = request.query_params.get("product")

        if product_id:
            reviews = Review.objects.filter(
                product_id=product_id
            )
        else:
            reviews = Review.objects.filter(
                user=request.user
            )

        serializer = ReviewSerializer(
            reviews,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):
        serializer = ReviewSerializer(
            data=request.data
        )

        if serializer.is_valid():
            product = serializer.validated_data["product"]

            # Check whether user purchased this product
            purchased = OrderItem.objects.filter(
                order__user=request.user,
                variant__product=product
            ).exists()

            if not purchased:
                return Response(
                    {
                        "detail": "You can only review a product you purchased."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            # Prevent duplicate reviews
            if Review.objects.filter(
                user=request.user,
                product=product
            ).exists():
                return Response(
                    {
                        "detail": "You have already reviewed this product."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            review = serializer.save(
                user=request.user
            )

            self.update_product_rating(product)

            return Response(
                ReviewSerializer(review).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        review = Review.objects.get(pk=pk)

        if review.user != request.user and not request.user.is_staff:
            return Response(
                {"detail": "You cannot update this review."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ReviewSerializer(
            review,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            review = serializer.save()

            self.update_product_rating(review.product)

            return Response(
                ReviewSerializer(review).data
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        review = Review.objects.get(pk=pk)

        if review.user != request.user and not request.user.is_staff:
            return Response(
                {"detail": "You cannot delete this review."},
                status=status.HTTP_403_FORBIDDEN
            )

        product = review.product

        review.delete()

        self.update_product_rating(product)

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )

    def update_product_rating(self, product):
        reviews = Review.objects.filter(product=product)

        total_reviews = reviews.count()

        if total_reviews > 0:
            total_rating = sum(
                review.rating for review in reviews
            )

            average_rating = (
                total_rating / total_reviews
            )
        else:
            average_rating = 0

        ProductRating.objects.update_or_create(
            product=product,
            defaults={
                "average_rating": average_rating,
                "total_reviews": total_reviews
            }
        )



class ProductRatingAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk=None):
        if pk:
            rating = ProductRating.objects.get(pk=pk)
            serializer = ProductRatingSerializer(rating)
            return Response(serializer.data)

        ratings = ProductRating.objects.all()
        serializer = ProductRatingSerializer(ratings, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can create product ratings."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ProductRatingSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can update product ratings."},
                status=status.HTTP_403_FORBIDDEN
            )

        rating = ProductRating.objects.get(pk=pk)

        serializer = ProductRatingSerializer(
            rating,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only admins can delete product ratings."},
                status=status.HTTP_403_FORBIDDEN
            )

        rating = ProductRating.objects.get(pk=pk)
        rating.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)



    
class AdminLoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response(
                {"detail": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request=request,
            email=email,
            password=password
        )

        if user is None:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_staff and not user.is_superuser:
            return Response(
                {"detail": "You are not authorized to access the admin dashboard."},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)

        return Response({
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": user.id,
                "email": user.email,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
            }
        })