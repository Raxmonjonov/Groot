from rest_framework import permissions, viewsets

from posts.views import IsOwnerOrReadOnly

from .models import QRCode
from .serializers import QRCodeSerializer


class QRCodeViewSet(viewsets.ModelViewSet):
    serializer_class = QRCodeSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        return QRCode.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
