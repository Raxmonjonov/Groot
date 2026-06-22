from rest_framework import serializers

from .models import QRCode


class QRCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = QRCode
        fields = [
            "id",
            "owner",
            "target_url",
            "purpose",
            "label",
            "generated_image",
            "created_at",
        ]
        read_only_fields = ["id", "owner", "generated_image", "created_at"]
