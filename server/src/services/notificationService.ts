import { prisma } from '../prisma.js';

let ioInstance: any = null;

export function setSocketIO(io: any) {
  ioInstance = io;
}

export async function createNotification(params: {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  metadata?: any;
}) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        message: params.message,
        link: params.link,
        metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      },
    });

    if (ioInstance) {
      // Emit to user's private room
      ioInstance.to(`user:${params.userId}`).emit('notification', notification);
    }

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
}
