import { Router, Request, Response } from 'express';
import User from '../models/User';
import { validate } from '../middleware/validate';
import { PushTokenSchema } from '../schemas';

const router = Router();

// PATCH /api/profile/push-token - Update push token
router.patch('/push-token', validate(PushTokenSchema), async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
    }

    const { pushToken } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { pushToken },
      { new: true }
    ).select('-__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    res.json({
      success: true,
      message: 'Push token updated successfully',
      user,
    });
  } catch (error) {
    console.error('[Profile] Push token error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'UPDATE_FAILED',
        message: 'Failed to update push token',
      },
    });
  }
});

export default router;
