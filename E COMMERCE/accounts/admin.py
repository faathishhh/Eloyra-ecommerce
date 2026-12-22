
from django.contrib import admin
from django.utils.html import format_html

from .models import (
    User,
    UserProfile,
    Address,
    Product,
    ProductImage,
    ProductVariant,
    Cart,
    CartItem,
    Order,
    OrderItem,
    Inventory,
    Coupon,
    CouponUsage,
)


admin.site.register(User)
admin.site.register(UserProfile)
admin.site.register(Address)


# =========================
# PRODUCT IMAGE
# =========================

@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "product",
        "image_preview",
    )

    search_fields = (
        "product__name",
    )

    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" width="80" height="60" '
                'style="object-fit: cover; border-radius: 6px;" />',
                obj.image.url
            )

        return "No Image"

    image_preview.short_description = "Image"


# =========================
# PRODUCT
# =========================

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "product_image",
        "name",
        "category",
        "price",
    )

    search_fields = (
        "name",
        "description",
    )

    list_filter = (
        "category",
    )

    ordering = (
        "id",
    )

    def product_image(self, obj):
        image = obj.productimage_set.first()

        if image and image.image:
            return format_html(
                '<img src="{}" width="70" height="55" '
                'style="object-fit: cover; border-radius: 6px;" />',
                image.image.url
            )

        return "No Image"

    product_image.short_description = "Image"


# =========================
# OTHER MODELS
# =========================

admin.site.register(ProductVariant)
admin.site.register(Cart)
admin.site.register(CartItem)


# =========================
# ORDER
# =========================

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "address",
        "status",
        "total_amount",
        "order_date",
    )

    list_filter = (
        "status",
        "order_date",
    )

    search_fields = (
        "id",
        "user__email",
    )

    ordering = (
        "-order_date",
    )


admin.site.register(OrderItem)
admin.site.register(Inventory)
admin.site.register(Coupon)
admin.site.register(CouponUsage)
