import type { OwnerProfile } from '@goodshotclub/shared';

import type { OwnerDocument } from '../models/owner.model.js';

export function toOwnerProfile(owner: OwnerDocument): OwnerProfile {
  return {
    id: owner._id.toString(),
    name: owner.name,
    email: owner.email,
    role: owner.role,
    status: owner.status,
  };
}
