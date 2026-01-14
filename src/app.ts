import express from 'express';
import { postRout } from './module/Post/post.route';
import { toNodeHandler } from "better-auth/node";
import { auth } from './lib/auth';
import config from './config';
import cors from "cors"
import { commentRout } from './module/Comment/comment.route';
import errorHandler from './middleware/globalErrorHandler';
import { notFound } from './middleware/notFound';

const app = express ();

app.use(express.json())

app.use(cors({
    origin: config.app_url || "http://localhost:3000",
    credentials: true
}))

app.use('/post', postRout);
app.use('/comment', commentRout)

app.all("/api/auth/*splat", toNodeHandler(auth));

app.get('/', (req, res) =>{
    res.send("My prisma server is running with Al-Amin Islam")
})
app.use(errorHandler)
app.use(notFound)


export default app