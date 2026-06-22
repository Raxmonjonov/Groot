from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.serializers import UserSerializer

from .models import Message
from .serializers import MessageSerializer

User = get_user_model()


class ThreadListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        sent_to = Message.objects.filter(sender=user).values_list("recipient_id", flat=True)
        received_from = Message.objects.filter(recipient=user).values_list("sender_id", flat=True)
        partner_ids = set(sent_to) | set(received_from)

        threads = []
        for partner_id in partner_ids:
            partner = User.objects.get(id=partner_id)
            last_message = (
                Message.objects.filter(
                    Q(sender=user, recipient=partner) | Q(sender=partner, recipient=user)
                )
                .order_by("-created_at")
                .first()
            )
            unread_count = Message.objects.filter(sender=partner, recipient=user, is_read=False).count()
            threads.append(
                {
                    "user": UserSerializer(partner, context={"request": request}).data,
                    "last_message": MessageSerializer(last_message, context={"request": request}).data,
                    "unread_count": unread_count,
                }
            )

        threads.sort(key=lambda t: t["last_message"]["created_at"], reverse=True)
        return Response(threads)


class MessageThreadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, username):
        target = get_object_or_404(User, username=username)
        messages = Message.objects.filter(
            Q(sender=request.user, recipient=target) | Q(sender=target, recipient=request.user)
        ).select_related("sender", "recipient")
        messages.filter(sender=target, recipient=request.user, is_read=False).update(is_read=True)
        serializer = MessageSerializer(messages, many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request, username):
        target = get_object_or_404(User, username=username)
        if target.id == request.user.id:
            return Response({"detail": "O'zingizga xabar yubora olmaysiz."}, status=status.HTTP_400_BAD_REQUEST)

        body = request.data.get("body", "").strip()
        if not body:
            return Response({"detail": "Xabar bo'sh bo'lishi mumkin emas."}, status=status.HTTP_400_BAD_REQUEST)

        message = Message.objects.create(sender=request.user, recipient=target, body=body)

        from notifications.utils import notify

        notify(target, request.user, "message", target=message)

        serializer = MessageSerializer(message, context={"request": request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)
