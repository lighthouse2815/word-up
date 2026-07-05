import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      app: 'WordUp API',
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
