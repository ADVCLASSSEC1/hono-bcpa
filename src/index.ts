import {Hono} from 'hono'
import {serve} from '@hono/node-server'
const app =new Hono()

interface User{
    name:String
    id:String
    email:String
    password?:String
}

const users:User[]=[];

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

//Sign-up
app.post('/signup',async (C)=>{
    const body=await C.req.json();
    const oldUser=users.find(u=>u.email==body.email);
    if(oldUser) 
        return C.json({error:"Email already Registered"},400)

    const NewUser:User={
        id:crypto.randomUUID(),
        name:body.name,
        email:body.email,
        password:body.password
    } ;
    users.push(NewUser);
    return C.json({message:"user successfully created",user:NewUser},201)

});

//sign-in
app.post('/signin', async (C) => {
    const body = await C.req.json();
    const user = users.find(u => u.email === body.email && u.password === body.password);
    if (!user) 
        return C.json({ error: "wrong email or password" }, 401);
    return C.json({ message: "Login successful!" });
});

//Get all user
app.get('/users', (C)=>C.json(users));

//Get by id
app.get('/users/:id', (c) => {
    const id = c.req.param('id');
    const user = users.find(u => u.id === id);
    if (!user) 
        return c.json({ error: "User not found" }, 404);
    return c.json(user);
});

//Delete by id
app.delete('/users/:id', (c) => {
    const id = c.req.param('id');
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return c.json({ error: "User not found" }, 404);
        users.splice(index, 1); 
    return c.json({ message: "User deleted successfully" });
});




serve({
    fetch:app.fetch,
    port:3000


})
// export default app
