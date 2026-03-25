from rest_framework import serializers
from .models import Categoria, Spesa

class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = '__all__' # Prendi tutti i campi del modello

class SpesaSerializer(serializers.ModelSerializer):
    # Questo serve per vedere il nome della categoria invece del semplice ID numero
    categoria_nome = serializers.ReadOnlyField(source='categoria.nome')

    class Meta:
        model = Spesa
        fields = ['id', 'data', 'descrizione', 'importo', 'categoria', 'categoria_nome']