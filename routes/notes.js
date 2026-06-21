const express = require('express');
const fetchUser = require('../middleware/fetchUser');
const router = express.Router();
const Notes = require('../models/Notes');
const { body, validationResult } = require('express-validator');

//Rout-1: fetch all notes of a loged in user : get "/api/notes/fetchallnotes" , require auth
router.get('/fetchallnotes', fetchUser, async (req, res) => {
    const notes = await Notes.find({ user: req.user.id }).sort({date: 1});
    res.json(notes);
})

//Rout-2: add notes of a loged in user : post "/api/notes/addnotes" , require auth
router.post('/addnotes', fetchUser, [
    body('title', 'Title is required').isLength({ min: 3 }),
    body('description', 'Please enter some valid description').isLength({ min: 5 })
], async (req, res) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).send({ errors: errors.array() });
    }
    try {
        const note = await Notes.create({
            user: req.user.id,
            title: req.body.title,
            description: req.body.description,
            tag: req.body.tag
        })

        res.send(note);
    }
    catch (error) {
        console.log(error.message);
        return res.status(500).send("Some internal server error");
    }
})

//Rout-3: update notes of a loged in user : put "/api/notes/updatenotes/:id" , require auth
router.put('/updatenotes/:id', fetchUser, async (req, res) => {

    const { title, description, tag } = req.body;
    //create newNote
    let newNote = {};

    if (title) { newNote.title = title; }
    if (description) { newNote.description = description; }
    if (tag) { newNote.tag = tag; }

    //find the note
    let note = await Notes.findById(req.params.id);

    if (!note) {
        return res.status(404).send("Not found");
    }
    if (note.user.toString() !== req.user.id) {
        return res.status(401).send("Not Allowed");
    }

    note = await Notes.findByIdAndUpdate(req.params.id, { $set: newNote }, { new: true });

    res.json({ note: note, message: "Note updated successfully" });
})

//Rout-3: delete notes of a loged in user : delete "/api/notes/deletenotes/:id" , require auth
router.delete('/deletenotes/:id', fetchUser, async (req, res) => {
    try {
        // 1. Find the note to verify ownership
        const note = await Notes.findById(req.params.id);
        console.log("notes vslue :", note);

        if (!note) {
            return res.status(404).send("Not Found");
        }
        if (note.user.toString() !== req.user.id) {
            return res.status(401).send("Not Allowed");
        }

        // 2. Trigger the pre-hook by using deleteOne on the model with _id
        const delNote = await Notes.deleteOne({ _id: req.params.id });
        res.send({ note: note, message: "Note deleted successfully" });
    } catch (err) {
        console.error(error.message);
        res.status(500).send("Internal Server Error");
    }
});

module.exports = router;