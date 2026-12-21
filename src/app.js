const express = require('express');
const path = require("path");
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app= express()
const port = 3000;
dotenv.config({
    path: path.join(__dirname, ".env")
});

app.use(bodyParser.json());

// Initialize Supabase Client
const supabaseURL = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseURL, supabaseKey);


// Directory Paths
const publicPath = path.join(__dirname, "..", "public");
const htmlPath = path.join(publicPath, "HTML Files")

//Static Middlewear
app.use(express.static(publicPath));
app.use(express.static(htmlPath))

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(htmlPath, "homePage.html"));
});



// Start Express 
app.listen(port, () => {
    console.log(`Express app listening on port ${port}`);
});

// Get accounts functions
app.get('/accounts', async (req, res) => {
    console.log('Attempting to get all Customers');

    const {data, error} = await supabase.from('accounts').select();

    if(error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        res.json({message: 'An error occured when attemping to retrieve your data'});
    } else {
        console.log(`Received Data: ${JSON.stringify(data)}`);
        res.json(data);
    }
})

// Get customer notes
app.get('/notebook:customerID', async (req, res) => {
    console.log('Attempting to get all of the customers notebooks');

    const customerID = req.params.customerID;

    const {data, error} = await supabase
    .from('customer_notebooks')
    .select(`
            customer_id,
            notebooks (notebook_id, created_at, notes)
        `).eq('customer_id', customerID);

    if(error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        res.json({message: 'An error occured when attemping to retrieve your data'});
    } else {
        return res.status(200).json(data);
    }
})

// Get account from a specific user function
app.post('/accounts-signin', async (req, res) => {
    const {userEmail, userPassword} = req.body;

    if (!userEmail || !userPassword) {
    return res.status(400).json({
        message: 'Email and password are required'
    });
    }

    const {data, error} = await supabase
    .from('accounts')
    .select('customer_id')
    .eq('email', userEmail)
    .eq('password', userPassword);

    if(error) {
         console.log(`Error: ${JSON.stringify(error)}`);
         res.statusCode = 500;
         res.json({message: 'An error occured when attemping to retrieve your data'});
    } else if (!data) {
        return res.status(404).json({
            message: 'customer not found'
        });
    } else {
        return res.status(200).json(data);
    }
})


// Put function: Adds a new customer into the accounts table 
app.post('/create_account', async (req, res) => {
    const {userFirstName, userLastName, userEmail, userPassword} = req.body;

    const{data, error} = await supabase
    .from('accounts')
    .insert([{
        first_name: userFirstName,
        last_name: userLastName,
        email: userEmail,
        password: userPassword
    }])
    .select();



    if(error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        return res.status(404).json({
            message: 'Encountered an error when creating new user'
        });
    } else{
        return res.status(201).json(data);
    }
});

app.post('/newNote', async (req, res) => {
    const {notebookID, note}= req.body;

    const{data, error} = await supabase
    .from('notebooks')
    .update({notes: note})
    .eq("notebook_id", notebookID)
    .select()

    if(error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        return res.status(500).json({
            message: 'Encountered an error when adding a new note'
        })
    } else {
        return res.status(201).json(data);
    }

})



// Page Not Found handler
app.use((req, res) => {
    res.status(404).sendFile(path.join(htmlPath, "404.html"));
});
