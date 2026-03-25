from rest_framework import viewsets
from .models import Categoria, Spesa
from .serializers import CategoriaSerializer, SpesaSerializer

class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer

class SpesaViewSet(viewsets.ModelViewSet):
    queryset = Spesa.objects.all().order_by('-data') # Ordinate dalla più recente
    serializer_class = SpesaSerializer