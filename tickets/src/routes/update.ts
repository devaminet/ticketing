import express, { Request, Response } from "express";
import {
  NotFoundError,
  validateRequest,
  requireAuth,
  NotAuthorizedError,
  BadRequestError,
} from "@tkhtickets/common";
import { body } from "express-validator";
import { Ticket } from "../models/Ticket";
import { TicketUpdatedPublisher } from "../events/publishers/ticker-updated-publisher";
import { natsWrapper } from "../nats-wrapper";

const router = express.Router();

router.put(
  "/api/tickets/:id",
  requireAuth,
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("price")
      .isFloat({ gt: 0 })
      .withMessage("Price should be greater than 0"),
    body("category").optional().isString().isLength({ max: 40 }),
    body("venue").optional().isString().isLength({ max: 120 }),
    body("date").optional({ values: "falsy" }).isISO8601().withMessage("Date must be a valid date"),
    body("description").optional().isString().isLength({ max: 1000 }),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      throw new NotFoundError();
    }

    if (ticket.orderId) {
      throw new BadRequestError("Cannot edit a reserved ticket");
    }

    if (ticket.userId !== req.currentUser?.id) {
      throw new NotAuthorizedError();
    }

    const { title, price, category, venue, date, description } = req.body;
    ticket.set({ title, price });
    if (category !== undefined) ticket.set({ category });
    if (venue !== undefined) ticket.set({ venue });
    if (description !== undefined) ticket.set({ description });
    if (date !== undefined) ticket.set({ date: date ? new Date(date) : undefined });
    await ticket.save();

    new TicketUpdatedPublisher(natsWrapper.client).publish({
      id: ticket.id,
      title: ticket.title,
      price: ticket.price,
      userId: ticket.userId,
      version: ticket.version,
    });

    res.send(ticket);
  }
);

export { router as updateTicketRouter };
