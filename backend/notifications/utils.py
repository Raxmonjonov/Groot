from .models import Notification


def notify(recipient, actor, verb, target=None):
    if recipient.id == actor.id:
        return None
    return Notification.objects.create(
        recipient=recipient,
        actor=actor,
        verb=verb,
        content_object=target,
    )
