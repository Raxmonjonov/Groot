from io import BytesIO

import qrcode
from django.conf import settings
from django.core.files.base import ContentFile
from django.db import models


class QRCode(models.Model):
    PROFILE_LINK = "profile_link"
    POST_LINK = "post_link"
    BLOG_LINK = "blog_link"
    CUSTOM = "custom"
    PURPOSE_CHOICES = [
        (PROFILE_LINK, "Profile link"),
        (POST_LINK, "Post link"),
        (BLOG_LINK, "Blog link"),
        (CUSTOM, "Custom URL"),
    ]

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="qrcodes")
    target_url = models.URLField(max_length=500)
    purpose = models.CharField(max_length=20, choices=PURPOSE_CHOICES, default=CUSTOM)
    label = models.CharField(max_length=100, blank=True)
    generated_image = models.ImageField(upload_to="qrcodes/%Y/%m/", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.generated_image:
            self._generate_image()
        super().save(*args, **kwargs)

    def _generate_image(self):
        img = qrcode.make(self.target_url)
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        filename = f"qr-{self.purpose}.png"
        self.generated_image.save(filename, ContentFile(buffer.getvalue()), save=False)

    def __str__(self):
        return self.label or self.target_url
