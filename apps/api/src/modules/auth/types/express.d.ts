import type { AuthenticatedUser, OwnerProfile } from '@goodshotclub/shared';

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticatedUser;
      owner?: OwnerProfile;
    }
  }
}

export {};
