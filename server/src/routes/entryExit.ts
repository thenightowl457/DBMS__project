// server/src/routes/entryExit.ts (Update)
import { Router } from 'express';
import { logEntry, logExit } from '../controllers/entryExit';
import prisma from '../utils/prisma';

const router = Router();

router.post('/entry', logEntry);
router.post('/exit', logExit);

// Helper to find active log for a slot
router.get('/active-log/:slotId', async (req, res) => {
  const { slotId } = req.params;
  try {
    const log = await prisma.entryExitLog.findFirst({
      where: { Slot_id: parseInt(slotId), Exit_time: null },
      orderBy: { Entry_time: 'desc' },
    });
    res.json(log);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch log' });
  }
});

export default router;
