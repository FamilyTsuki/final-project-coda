import 'dotenv/config';
import app from './app.js';

console.log(process.env.PORT); //5000
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server open http://localhost:${PORT}`);
});





