from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoriaViewSet, SpesaViewSet

router = DefaultRouter()
router.register(r'categorie', CategoriaViewSet)
router.register(r'spese', SpesaViewSet)

urlpatterns = [
    path('', include(router.urls)),
]