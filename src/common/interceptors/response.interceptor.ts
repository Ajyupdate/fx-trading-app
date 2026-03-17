import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const response = context.switchToHttp().getResponse();
    const statusCode = response.statusCode;

    return next.handle().pipe(
      map((data) => ({
        statusCode,
        message: this.getSuccessMessage(statusCode, context.getHandler().name),
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }

  private getSuccessMessage(statusCode: number, handlerName: string): string {
    if (statusCode >= 200 && statusCode < 300) {
      const action = handlerName.replace(/[A-Z]/g, ' $&').toLowerCase().trim();
      return `${action.charAt(0).toUpperCase() + action.slice(1)} successful`;
    }
    return 'Operation completed';
  }
}
