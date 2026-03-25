from django.db import models

class Categoria(models.Model):
    nome = models.CharField(max_length=100)
    
    def __str__(self):
        return self.nome
    
    class Meta:
        verbose_name_plural = "Categorie" # Corregge il plurale nell'admin

class Spesa(models.Model):
    data = models.DateField()
    descrizione = models.CharField(max_length=255)
    importo = models.DecimalField(max_digits=10, decimal_places=2)
    # Colleghiamo la spesa a una categoria
    categoria = models.ForeignKey(Categoria, on_delete=models.CASCADE, related_name='spese')

    def __str__(self):
        return f"{self.descrizione} - {self.importo}€"