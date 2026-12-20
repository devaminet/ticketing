import { requireAuth, validateRequest } from "@tkhtickets/common";
import express, { Request, Response } from "express";
import { body } from "express-validator";
import { Ticket } from "../models/Ticket";
import { TicketCreatedPublisher } from "../events/publishers/ticket-created-publisher";
import { natsWrapper } from "../nats-wrapper";

const router = express.Router();

router.post(
  "/api/tickets",
  requireAuth,
  [
    body("title").not().isEmpty().withMessage("Title is required"),
    body("price")
      .isFloat({ gt: 0 })
      .withMessage("Price must be greater than 0"),
    body("category").optional().isString().isLength({ max: 40 }),
    body("venue").optional().isString().isLength({ max: 120 }),
    body("date").optional({ values: "falsy" }).isISO8601().withMessage("Date must be a valid date"),
    body("description").optional().isString().isLength({ max: 1000 }),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    const { title, price, category, venue, date, description } = req.body;
    const ticket = Ticket.build({
      title,
      price,
      userId: req.currentUser?.id!,
      category,
      venue,
      date: date ? new Date(date) : undefined,
      description,
    });
    await ticket.save();
    await new TicketCreatedPublisher(natsWrapper.client).publish({
      id: ticket.id,
      title: ticket.title,
      price: ticket.price,
      userId: ticket.userId,
      version: ticket.version,
    });
    res.status(201).send(ticket);
  }
);

export { router as createTicketsRouter };
