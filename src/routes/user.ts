import { Hono } from "hono";
import { PrismaClient } from "@prisma/client/edge";
import { withAccelerate } from "@prisma/extension-accelerate";
import { sign } from 'hono/jwt'; // Removed unused decode and verify
import { signupInput, signinInput } from "@100xdevs/medium-common";

export const userRouter = new Hono<{
  Bindings: {
    DATABASE_URL: string;
    JWT_SECRET: string;
  };
}>();

userRouter.post("/signup", async (c) => {
  const body = await c.req.json();

  const { success } = signupInput.safeParse(body);
  if (!success) {
    c.status(411);
    return c.json({ message: "Inputs not correct" });
  }

  const prisma = new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate());

  try {
    const user = await prisma.user.create({
      data: {
        username: body.username,
        password: body.password, // **CRITICAL: HASH THIS PASSWORD!**
        name: body.name,
      }
    });

    const jwt = await sign({
      id: user.id
    }, c.env.JWT_SECRET);

    return c.json({ jwt }); // Returning JSON for consistency
  } catch (error) {
    console.error(error); // Use console.error for errors
    c.status(409); // More specific status code for a unique constraint error
    return c.json({ message: "User with this email already exists." });
  }
});

userRouter.post('/signin', async (c) => {
  const body = await c.req.json();

  const { success } = signinInput.safeParse(body);
  if (!success) {
    c.status(411);
    return c.json({ message: "Inputs not correct" });
  }
  
  const prisma = new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL, // Removed unnecessary '?'
  }).$extends(withAccelerate());

  try {
    const user = await prisma.user.findUnique({
      where: {
        username: body.username,
        password: body.password, // **CRITICAL: DO NOT DO THIS!**
      }
    });

    if (!user) {
      c.status(403);
      return c.json({ error: "user not found" });
    }

    const jwt = await sign({ id: user.id }, c.env.JWT_SECRET);
    return c.json({ jwt });
  } catch (error) {
    console.error(error);
    c.status(411);
    return c.json({ message: "Invalid" });
  }
});