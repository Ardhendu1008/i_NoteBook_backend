const mongoose = require('mongoose');
const { Schema } = mongoose;

//notes schema for mongoDB
const NotesSchema = new Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true,
  },
  tag: {
    type: String,
    default: "general"
  },
  date: {
    type: Date,
    default: Date.now
  }
});

// backup deleted notes
NotesSchema.pre('deleteOne', { query: true, document: false }, async function () {
  try {
    const doc = await this.model.findOne(this.getQuery());
    if (doc) {
      try {
        const data = doc.toObject();

        // Rename 'date' to 'originalDate' for the backup
        data.originalDate = data.date;

        // Create the backup entry
        // Note: We use the string name 'NotesBackup' 
        await mongoose.model('NotesBackup').create(data);
        console.log(`Note "${doc.title}" archived successfully.`);
      } catch (err) {
        console.log(err);
      }
    }
  } catch (err) {
    consol.log(err);
  }
});

const Notes = mongoose.model('notes', NotesSchema);
Notes.createIndexes();
module.exports = Notes;