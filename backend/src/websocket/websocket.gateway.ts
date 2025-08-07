import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from './guards/ws-jwt.guard';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
@UseGuards(WsJwtGuard)
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients: Map<string, Socket> = new Map();

  handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      this.connectedClients.set(userId, client);
      client.join(`user:${userId}`);
      console.log(`Client connected: ${userId}`);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      this.connectedClients.delete(userId);
      client.leave(`user:${userId}`);
      console.log(`Client disconnected: ${userId}`);
    }
  }

  @SubscribeMessage('join-dispute-room')
  handleJoinDisputeRoom(client: Socket, disputeId: string) {
    client.join(`dispute:${disputeId}`);
    console.log(`Client joined dispute room: ${disputeId}`);
  }

  @SubscribeMessage('leave-dispute-room')
  handleLeaveDisputeRoom(client: Socket, disputeId: string) {
    client.leave(`dispute:${disputeId}`);
    console.log(`Client left dispute room: ${disputeId}`);
  }

  // Method to emit dispute status updates
  emitDisputeStatusUpdate(disputeId: string, data: any) {
    this.server.to(`dispute:${disputeId}`).emit('dispute-status-updated', data);
  }

  // Method to emit user-specific updates
  emitUserUpdate(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  // Method to emit admin updates
  emitAdminUpdate(event: string, data: any) {
    this.server.to('admin').emit(event, data);
  }
} 