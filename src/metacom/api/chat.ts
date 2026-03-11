import { Injectable, Logger } from '@nestjs/common';
import { ApiUnit } from './api-unit.interface';
import { StorageService } from '../../storage/storage.service';

@Injectable()
export class ChatService implements ApiUnit {
  private readonly logger = new Logger('Chat');
  private readonly rooms = new Map<string, any>();
  private readonly roomClients = new Map<string, Set<any>>();
  private state = new Map<string, any>();
  constructor(private readonly storage: StorageService) {}

  async getRoom(name: string) {
    //this.logger.log(`Chat/getRoom called for name: ${args.name}`);
    this.logger.log(`Chat/getRoom called for name: ${name}`);
    // const { name } = args;
    let room = this.rooms.get(name);
    this.logger.log(`Chat/getRoom room: ${room}`);
    if (room) return room;
    const id = 'room:' + name;
    const exists = await this.storage.has(id);
    if (!exists) {
      await this.storage.set(id, { name, createdAt: Date.now() });
    }
    room = new Set();
    this.rooms.set(name, room);
    return room;
  }
  send(args: { name: string; message: any }) {
    const { name, message } = args;

    const clients = this.roomClients.get(name);

    if (!clients) {
      this.logger.warn(`Кімната ${name} не знайдена або порожня`);
      return;
    }
    for (const client of clients) {
      client.emit('chat/message', { room: name, message });
    }
  }

  async getMessage(args: { id: string }) {
    return await this.storage.get(args.id);
  }

  async setMessage(args: { data: any }) {
    const { data } = args;
    const exists = await this.storage.has(data.id);
    if (exists) return;
    await this.storage.set(data.id, data);
  }

  async updateMessage(args: { id: string; delta: any }) {
    await this.storage.update(args.id, args.delta);
  }

  async getMessageIds(args: { room: string }) {
    const key = 'room:' + args.room + ':messages';
    const record = await this.storage.get(key);
    return record?.ids ?? [];
  }

  async addMessageId(args: { room: string; id: string }) {
    const { room, id } = args;
    const key = 'room:' + room + ':messages';
    const ids = await this.getMessageIds({ room });
    if (ids.includes(id)) return;
    ids.push(id);
    await this.storage.set(key, { ids });
  }

  async getDeltas() {
    const record = await this.storage.get('sync:deltas');
    return record?.deltas ?? [];
  }

  async appendDeltas(args: { deltas: any[] }) {
    const existing = await this.getDeltas();
    const deltasRecord = { deltas: existing.concat(args.deltas) };
    await this.storage.set('sync:deltas', deltasRecord);
  }
  /*async subscribe(args: { room: string }, context: any) {
    const { room } = args;
    this.logger.log(`Chat/subscribe to room: ${room}`);
    const clients = await this.getRoom(room);
    clients.add(context.client);
    context.client.on('close', () => {
      clients.delete(context.client);
    });
    return true;
  }

  async unsubscribe(args: { room: string }, context: any) {
    const { room } = args;
    this.logger.log(`Chat/unsubscribe from room: ${room}`);
    const clients = this.roomClients.get(room);
    if (clients) {
      clients.delete(context.client);
    }
    return { status: 'ok' };
  }

  async applyDelta(args: { deltas: any[]; room: string }) {
    const { deltas, room } = args;
    this.logger.log(`Chat/applyDelta for room: ${room}`);

    const clients = this.roomClients.get(room);
    if (clients) {
      for (const client of clients) {
        client.emit('delta', { data: deltas });
      }
    }
    return { status: 'ok' };
  }

  async sendMessage(args: { username: string; content: string }) {
    const { username, content } = args;
    if (!content) {
      this.logger.warn(`Chat/sendMessage: content is empty`);
      return;
    }
    if (!username) {
      this.logger.warn(`Chat/sendMessage: username is empty`);
      return;
    }
    const delta = this.addMessage(content, username)
    const deltas = [delta];
    return await this.applyDelta({ deltas, room: 'sync' });
  }

  async applyDeltas(args: { deltas: any[], room: string }) {
    const { deltas } = args;
  }
  addMessage(content: string, username: string) {
    const id = this.generateId();
    const timestamp = Date.now();
    const reactions = {... this.REACTIONS}
    const message = { id, content, username, timestamp, reactions }
    this.state.set(id, message);
    return { strategy: 'lww', entity: 'message', record: message };
  }

  generateId() {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  }
  async message(args: { roomName: string; message: any }) {
    this.logger.log(`Chat/message called for room: ${args.roomName}`);
    const { roomName, message } = args;
    const room = await this.getRoom({ name: roomName });
    room.messages.push(message);
    await this.storage.update('room:' + roomName, { messages: room.messages });

    // Розіслати подію про нове повідомлення
    this.send({ name: roomName, message });

    return { status: 'ok' };
  }

  async deleteRoom(args: { name: string }) {
    this.logger.log(`Chat/deleteRoom called for name: ${args.name}`);
    const { name } = args;
    this.rooms.delete(name);
  }
*/
}
