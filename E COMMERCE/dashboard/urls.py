from django.urls import path

from .views import (
    DashboardAPIView,
    AdminOrdersAPIView,
    AdminUsersAPIView,
    AdminProductsAPIView,
    AdminPaymentsAPIView,
    AdminPendingPaymentsAPIView,
    AdminCategoriesAPIView
)

urlpatterns = [
    path(
        "",
        DashboardAPIView.as_view(),
        name="dashboard"
    ),

    # ==========================================
    # ADMIN ORDERS
    # ==========================================

    path(
        "orders/",
        AdminOrdersAPIView.as_view(),
        name="admin-orders"
    ),

    path(
        "orders/<int:pk>/",
        AdminOrdersAPIView.as_view(),
        name="admin-order-detail"
    ),

    # ==========================================
    # ADMIN USERS
    # ==========================================

    path(
        "users/",
        AdminUsersAPIView.as_view(),
        name="admin-users"
    ),

    path(
        "users/<int:pk>/",
        AdminUsersAPIView.as_view(),
        name="admin-user-detail"
    ),

    # ==========================================
# ADMIN PRODUCTS
# ==========================================

path(
    "products/",
    AdminProductsAPIView.as_view(),
    name="admin-products"
),

path(
    "products/<int:pk>/",
    AdminProductsAPIView.as_view(),
    name="admin-product-detail"
),

path("payments/", AdminPaymentsAPIView.as_view(), name="admin-payments"),
path(
    "payments/<int:pk>/",
    AdminPaymentsAPIView.as_view(),
    name="admin-payment-detail"
),

path(
    "pending-payments/",
    AdminPendingPaymentsAPIView.as_view(),
    name="admin-pending-payments"
),

path(
    "pending-payments/<int:pk>/",
    AdminPendingPaymentsAPIView.as_view(),
    name="admin-pending-payment-detail"
),

path(
    "categories/",
    AdminCategoriesAPIView.as_view(),
    name="admin-categories"
),

path(
    "categories/<int:pk>/",
    AdminCategoriesAPIView.as_view(),
    name="admin-category-detail"
),
]