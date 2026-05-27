import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import emailRouter from "./email";
import openaiRouter from "./openai/index";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(emailRouter);
router.use(openaiRouter);

export default router;
