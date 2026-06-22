from rest_framework.routers import DefaultRouter

from .views import QRCodeViewSet

router = DefaultRouter()
router.register("", QRCodeViewSet, basename="qrcode")

urlpatterns = router.urls
