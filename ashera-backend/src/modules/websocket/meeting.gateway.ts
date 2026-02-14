import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000', process.env.FRONTEND_URL || '*'],
    credentials: true,
  },
  namespace: '/meetings',
})
export class MeetingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MeetingGateway.name);
  // Map userId to socket IDs
  private userSockets = new Map<string, Set<string>>();

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        this.logger.warn(`Client ${client.id} connected without auth`);
        // Allow anonymous connections for development
        return;
      }

      const payload = this.jwtService.verify(token);
      const userId = payload.sub;

      // Store client-user mapping
      client.data.userId = userId;

      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);

      // Join user-specific room
      client.join(`user:${userId}`);

      this.logger.log(`Client ${client.id} connected for user ${userId}`);
    } catch (error) {
      this.logger.warn(`Auth failed for client ${client.id}: ${error.message}`);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.userSockets.delete(userId);
        }
      }
    }
    this.logger.log(`Client ${client.id} disconnected`);
  }

  /**
   * Client subscribes to a specific meeting's events
   */
  @SubscribeMessage('subscribe-meeting')
  handleSubscribeMeeting(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { meetingId: string },
  ) {
    client.join(`meeting:${data.meetingId}`);
    this.logger.log(
      `Client ${client.id} subscribed to meeting ${data.meetingId}`,
    );
    return { success: true };
  }

  /**
   * Client unsubscribes from a meeting
   */
  @SubscribeMessage('unsubscribe-meeting')
  handleUnsubscribeMeeting(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { meetingId: string },
  ) {
    client.leave(`meeting:${data.meetingId}`);
    return { success: true };
  }

  /**
   * Emit event to a specific user (all their connected sockets)
   */
  emitToUser(userId: string, event: string, data: any) {
    this.server?.to(`user:${userId}`).emit(event, data);
  }

  /**
   * Emit event to all subscribers of a specific meeting
   */
  emitToMeeting(meetingId: string, event: string, data: any) {
    this.server?.to(`meeting:${meetingId}`).emit(event, data);
  }

  /**
   * Emit transcript update
   */
  emitTranscriptUpdate(
    userId: string,
    meetingId: string,
    chunks: any[],
  ) {
    this.emitToUser(userId, 'transcript-update', {
      meetingId,
      chunks,
    });
  }

  /**
   * Emit live brief
   */
  emitLiveBrief(userId: string, brief: any) {
    this.emitToUser(userId, 'live-brief', brief);
  }

  /**
   * Emit meeting status change
   */
  emitMeetingStatus(
    userId: string,
    meetingId: string,
    status: string,
  ) {
    this.emitToUser(userId, 'meeting-status', { meetingId, status });
  }
}
