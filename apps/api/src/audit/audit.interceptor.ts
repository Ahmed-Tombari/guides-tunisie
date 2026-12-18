import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { mergeMap } from "rxjs/operators";
import { AuditService, ipOf } from "./audit.service";

// Records every successful state-changing request made by a signed-in staff member.
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private audit: AuditService) {}

  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    return next.handle().pipe(
      mergeMap(async (value) => {
        if (req.user && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
          const route = String(req.route?.path ?? req.path).replace(/^\/api\/v1\//, "").replace(/^\//, "");
          await this.audit.log({
            userId: req.user.sub, userEmail: req.user.email, action: `${req.method} ${route}`,
            entity: route.split("/")[0], entityId: req.params?.id, ip: ipOf(req),
          });
        }
        return value;
      })
    );
  }
}
