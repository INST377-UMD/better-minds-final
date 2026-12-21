let customerID;
let notebookID;
let customerNotes;

function userSignInDialog() {
    const signInPage = document.getElementById('sign-in-dialog');
    const closeButton = document.getElementById('sign-in-close');
    const signInPager = document.getElementById('sign-in-pager');

    signInPage.showModal();
    signInPager.style.display = 'none'
    closeButton.addEventListener("click", () => {
        signInPage.close();
        signInPager.style.display = 'flex';
    })
}

function createAccountDialog() {
    const accountPage = document.getElementById('create-account-dialog');
    const signInPage = document.getElementById('sign-in-dialog');
    const closeButton = document.getElementById('create-account-close');

    signInPage.close();
    accountPage.showModal();

    closeButton.addEventListener("click", () => {
        accountPage.close();
    })
}


function openNoteDialog() {
    const noteDialog = document.getElementById('note-dialog');
    noteDialog.showModal();
}

function closeNoteDialog(){
    const noteDialog = document.getElementById('note-dialog');
    const titleInput = document.getElementById('noteTitle');
    const contentInput = document.getElementById('noteContent');

    titleInput.value = '';
    contentInput.value = '';
    noteDialog.close();
}


async function createAccount() {
    const userFirstName = document.getElementById('user-first-name').value.trim().toLowerCase();
    const userLastName = document.getElementById('user-last-name').value.trim().toLowerCase();
    const userEmail = document.getElementById('account-email').value.trim().toLowerCase();
    const userPassword = document.getElementById('account-password').value.trim().toLowerCase();

    try {
        const response = await fetch('/create_account', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                userFirstName: userFirstName,
                userLastName: userLastName,
                userEmail: userEmail,
                userPassword: userPassword
            })
        });

        const data = await response.json();

        if(!response.ok) {
            alert(data.message);
            return;
        }

        console.log('Account Created: ', data);
        alert('Account Created Succesfully!');
        const accountPage = document.getElementById('create-account-dialog');
        accountPage.close();
        signIn(data[0].email, data[0].password);

    } catch (error) {
        console.log(error);
    }

}

async function signIn(email, password){
    let userEmail = '';
    let userPassword ='';

    if(email === null && password === null){
        userEmail = document.getElementById('sign-in-email').value.trim().toLowerCase();
        userPassword = document.getElementById('sign-in-password').value.trim();
    } else {
        userEmail = email;
        userPassword = password;
    }



    try {

        const response = await fetch('/accounts-signin', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                userEmail: userEmail,
                userPassword: userPassword 
            })
        });

        const data = await response.json();

        if(!response.ok) {
            alert(data.message);
            return;
        }

        if (!response.ok || !data[0]) {

            alert(data.message || 'Incorrect email or password');
            return;

        }

        customerID = data[0].customer_id;
        console.log('CustomerID: ' , customerID);
        document.getElementById('sign-in-dialog').close()
        document.getElementById('sign-in-button').style.display = 'none';
        document.getElementById('add-note-button').style.display = 'inline-block';

        populatePage(customerID);

    } catch(error) {
        console.log(error);
    }

}

async function populatePage(customerID) {

    const notesGrid = document.getElementById('notes-grid');
    notesGrid.innerHTML = '';

    try {
        const response = await fetch(`/notebook${customerID}`);

        const data = await response.json();

        if(!response.ok) {

            alert(data.message);
            return;
        }

        customerNotebooks = []

        for (let i = 0; i < data.length; i++) {
            customerNotebooks.push(data[i].notebooks);
        }
        console.log('Customer Notebooks:', customerNotebooks);
        console.log(customerNotebooks[0].notes.length);
        notebookID = customerNotebooks[0].notebook_id;
        customerNotes = customerNotebooks[0].notes;
        console.log(notebookID);
    } catch(error){
        console.log(error);
    }


    if(customerNotebooks[0].notes.length == 0) {
        notesGrid.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-inner-container">
                <h2>No Notes yet</h2>
                <p>Create your first note to get started!</p>
                <button class="add-note-button" onclick="openNoteDialog()">+ Add Your First Note!</button>
            </div>
        </div>
        `
        return;
    }else {
        customerNotebooks.forEach((notebook) => {
            const notes = notebook.notes;

            notes.forEach((note) => {
                const noteTitle = note.title;
                const noteContent = note.content;

                const noteCard = document.createElement("div")
                noteCard.setAttribute('class', 'note-card');
                noteCard.innerHTML = `
                        <h2>Note title: ${noteTitle}</h2>
                        <p>${noteContent}</p>
                `;

                notesGrid.appendChild(noteCard);

            })
        })
    }
}

async function saveNote() {
    const noteTitle = document.getElementById('noteTitle').value.trim();
    const noteContent = document.getElementById('noteContent').value.trim();

    const newNote = {
        title: noteTitle,
        content: noteContent
    }

    customerNotes.push(newNote);
    console.log(customerNotes);

    try {
        const response = await fetch('/newNote', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                notebookID: notebookID,
                note: customerNotes
            })
        });

        if(!response.ok) {

            alert(data.message);
            return;
        }

        closeNoteDialog()
        populatePage(customerID);
    } catch(error) {
        console.log(error);
    }

}