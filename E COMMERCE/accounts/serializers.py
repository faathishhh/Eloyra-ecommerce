from rest_framework import serializers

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
)

from django.contrib.auth import get_user_model

User = get_user_model()


# ============================================================
# REGISTER
# ============================================================

class RegisterSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "password",
        ]

        extra_kwargs = {
            "password": {
                "write_only": True
            }
        }

    def create(self, validated_data):

        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"]
        )

        return user
# ============================================================
# ADMIN USER
# ============================================================

class AdminUserSerializer(serializers.ModelSerializer):

    order_count = serializers.SerializerMethodField()

    total_spent = serializers.SerializerMethodField()

    class Meta:
        model = User

        fields = [
            "id",
            "email",
            "is_active",
            "is_staff",
            "date_joined",
            "order_count",
            "total_spent",
        ]

        read_only_fields = [
            "id",
            "email",
            "date_joined",
            "order_count",
            "total_spent",
        ]

    def get_order_count(self, obj):

        return obj.order_set.count()

    def get_total_spent(self, obj):

        from django.db.models import Sum

        total = obj.order_set.aggregate(
            total=Sum("total_amount")
        )["total"]

        return total or 0

# ============================================================
# ADDRESS
# ============================================================

class AddressSerializer(serializers.ModelSerializer):

    class Meta:
        model = Address
        fields = "__all__"

        read_only_fields = [
            "id",
            "user",
        ]


# ============================================================
# CATEGORY
# ============================================================

class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = "__all__"


# ============================================================
# PRODUCT
# ============================================================

class ProductSerializer(serializers.ModelSerializer):

    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=0
    )

    class Meta:
        model = Product
        fields = "__all__"


# ============================================================
# PRODUCT IMAGE
# ============================================================

class ProductImageSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProductImage
        fields = "__all__"


# ============================================================
# PRODUCT VARIANT
# ============================================================

class ProductVariantSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    class Meta:
        model = ProductVariant

        fields = "__all__"

        read_only_fields = [
            "id",
            "product_name",
        ]


# ============================================================
# PRODUCT ATTRIBUTE
# ============================================================

class ProductAttributeSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProductAttribute
        fields = "__all__"


# ============================================================
# ATTRIBUTE VALUE
# ============================================================

class AttributeValueSerializer(serializers.ModelSerializer):

    class Meta:
        model = AttributeValue
        fields = "__all__"


# ============================================================
# INVENTORY
# ============================================================

class InventorySerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="variant.product.name",
        read_only=True
    )

    class Meta:
        model = Inventory

        fields = "__all__"

        read_only_fields = [
            "id",
            "product_name",
        ]


# ============================================================
# STOCK MOVEMENT
# ============================================================

class StockMovementSerializer(serializers.ModelSerializer):

    class Meta:
        model = StockMovement
        fields = "__all__"


# ============================================================
# CART
# ============================================================

class CartSerializer(serializers.ModelSerializer):

    class Meta:
        model = Cart

        fields = "__all__"

        read_only_fields = [
            "id",
            "user",
        ]


# ============================================================
# CART ITEM
# ============================================================

class CartItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = CartItem
        fields = "__all__"


# ============================================================
# WISHLIST
# ============================================================

class WishlistSerializer(serializers.ModelSerializer):

    class Meta:
        model = Wishlist
        fields = "__all__"


# ============================================================
# WISHLIST ITEM
# ============================================================

class WishlistItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = WishlistItem
        fields = "__all__"


# ============================================================
# ORDER ITEM
# ============================================================

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="variant.product.name",
        read_only=True
    )

    size = serializers.CharField(
        source="variant.size",
        read_only=True
    )

    colour = serializers.CharField(
        source="variant.colour",
        read_only=True
    )

    sku = serializers.CharField(
        source="variant.sku",
        read_only=True
    )

    product_image = serializers.SerializerMethodField()

    line_total = serializers.SerializerMethodField()

    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=0
    )

    class Meta:
        model = OrderItem

        fields = [
            "id",
            "order",
            "variant",
            "product_name",
            "product_image",
            "size",
            "colour",
            "sku",
            "quantity",
            "price",
            "line_total",
        ]

        read_only_fields = [
            "id",
            "product_name",
            "product_image",
            "size",
            "colour",
            "sku",
            "line_total",
        ]

    def get_product_image(self, obj):
        product = obj.variant.product

        image = ProductImage.objects.filter(
            product=product
        ).first()

        if not image or not image.image:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(
                image.image.url
            )

        return image.image.url

    def get_line_total(self, obj):
        return obj.price * obj.quantity



# ============================================================
# ORDER
# ============================================================

class OrderSerializer(serializers.ModelSerializer):

    user_email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    address_details = serializers.SerializerMethodField()

    order_items = serializers.SerializerMethodField()

    class Meta:
        model = Order

        fields = [
            "id",
            "user",
            "user_email",
            "address",
            "address_details",
            "order_date",
            "status",
            "total_amount",
            "order_items",
        ]

        read_only_fields = [
            "id",
            "user",
            "user_email",
            "address_details",
            "order_date",
            "total_amount",
            "status",
            "order_items",
        ]

    def get_address_details(self, obj):

        if not obj.address:
            return None

        return {
            "full_name": obj.address.full_name,
            "phone": obj.address.phone,
            "address_line": obj.address.address_line,
            "city": obj.address.city,
            "state": obj.address.state,
            "pincode": obj.address.pincode,
            "country": obj.address.country,
        }

    def get_order_items(self, obj):

        items = OrderItem.objects.filter(
            order=obj
        )

        return OrderItemSerializer(
            items,
            many=True
        ).data


# ============================================================
# ORDER STATUS HISTORY
# ============================================================

class OrderStatusHistorySerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderStatusHistory

        fields = "__all__"

        read_only_fields = [
            "id",
            "changed_at",
        ]


# ============================================================
# PAYMENT
# ============================================================


class PaymentSerializer(serializers.ModelSerializer):

    customer_email = serializers.EmailField(
        source="order.user.email",
        read_only=True
    )

    order_total = serializers.DecimalField(
        source="order.total_amount",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Payment

        fields = [
            "id",
            "order",
            "customer_email",
            "order_total",
            "payment_method",
            "payment_status",
            "amount",
            "paid_at",
        ]

        read_only_fields = [
            "id",
            "amount",
            "paid_at",
            "payment_status",
            "customer_email",
            "order_total",
        ]


# ============================================================
# PAYMENT TRANSACTION
# ============================================================

class PaymentTransactionSerializer(serializers.ModelSerializer):

    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = PaymentTransaction

        fields = "__all__"

        read_only_fields = [
            "id",
            "amount",
            "created_at",
        ]


# ============================================================
# SHIPMENT
# ============================================================

class ShipmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Shipment

        fields = "__all__"

        read_only_fields = [
            "id",
            "shipped_at",
            "delivered_at",
        ]


# ============================================================
# SHIPMENT TRACKING
# ============================================================

class ShipmentTrackingSerializer(serializers.ModelSerializer):

    class Meta:
        model = ShipmentTracking

        fields = "__all__"

        read_only_fields = [
            "id",
            "updated_at",
        ]


# ============================================================
# COUPON
# ============================================================

class CouponSerializer(serializers.ModelSerializer):

    discount_percentage = serializers.DecimalField(
        max_digits=5,
        decimal_places=2,
        min_value=0,
        max_value=100
    )

    class Meta:
        model = Coupon
        fields = "__all__"


# ============================================================
# COUPON USAGE
# ============================================================

class CouponUsageSerializer(serializers.ModelSerializer):

    class Meta:
        model = CouponUsage

        fields = "__all__"

        read_only_fields = [
            "used_at",
        ]


# ============================================================
# REVIEW
# ============================================================

class ReviewSerializer(serializers.ModelSerializer):

    rating = serializers.IntegerField(
        min_value=1,
        max_value=5
    )

    class Meta:
        model = Review

        fields = "__all__"

        read_only_fields = [
            "id",
            "user",
            "created_at",
        ]


# ============================================================
# PRODUCT RATING
# ============================================================

class ProductRatingSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProductRating

        fields = "__all__"

        read_only_fields = [
            "id",
            "average_rating",
            "total_reviews",
        ]