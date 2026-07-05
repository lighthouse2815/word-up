import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

import { APP_CONSTANTS } from '../constants/app.constants';

type ApiSuccessResponse<T> = {
  success: true;
  message: string;
  data: T;
};

@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<T>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        if (this.isWrappedResponse(data)) {
          return data;
        }

        return {
          success: true,
          message: APP_CONSTANTS.DEFAULT_SUCCESS_MESSAGE,
          data,
        };
      }),
    );
  }

  private isWrappedResponse(value: unknown): value is ApiSuccessResponse<T> {
    if (!value || typeof value !== 'object') {
      return false;
    }

    return 'success' in value && 'message' in value && 'data' in value;
  }
}
