const express = require('express');
const fetchUser = require('../middleware/fetchUser');
const router = express.Router();
const NotesBackup = require("../models/NotesBackup");

//Rout-1: fetch all backup notes of a loged in user : get "/api/bin/fetchallnotes" , require auth
router.get('/fetchallnotes', fetchUser, async (req, res) => {
    console.log("Hi from bin");
    const notes = await NotesBackup.find({user: req.user.id}).sort({deletedAt: 1});
    res.json(notes);
})

//Rout-2: delete backup notes of a loged in user : delete "/api/bin/deletenotes/:id" , require auth
// router.delete('/deletenotes/:id', fetchUser, async (req, res) => {

//     let note  = await NotesBackup.findById(req.params.id);
    
//     if(!note)
//     {
//         return res.status(404).send("Not Found");
//     }
//     if(note.user.toString() !== req.user.id)
//     {
//         return res.status(401).send("Not Allowed");
//     }

//     note = await NotesBackup.findByIdAndDelete(req.params.id);
//     res.send({note: note, message:"Note deleted successfully"});
// })

// not checked

//Rout-2: restore backup notes of a loged in user : delete "/api/bin/restore/:id" , require auth
router.delete('/restore/:id', fetchUser, async (req, res) => {

    try {
        // 1. Find the note to verify ownership
        let note = await NotesBackup.findById(req.params.id);

        if (!note) {
            return res.status(404).send("Not Found");
        }

        if (note.user.toString() !== req.user.id) {
            return res.status(401).send("Not Allowed");
        }

        // 2. Trigger the pre-hook by using deleteOne on the model with _id
        // Change 'id' to '_id' to ensure the hook's findOne query works
        const result = await NotesBackup.deleteOne({ _id: req.params.id });

        res.send({ result: result, message: "Note restored and removed from backup" });
        
    } catch (error) {
        console.error(error.message);
        res.status(500).send("Internal Server Error");
    }
});


module.exports = router;