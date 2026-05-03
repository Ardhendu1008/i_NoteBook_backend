const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotesBackupSchema = new mongoose.Schema({
  // Reference to who owned the note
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
    required: true
  },
  tag: String,
  originalDate: Date, // When the note was originally created
  deletedAt: {
    type: Date,
    default: Date.now,
    expires: '1d' // create TTL index
  }
});

//restore the deleted notes 
NotesBackupSchema.pre('deleteOne', {query: true, document: false}, async function () {
  try {
    const doc = await this.model.findOne(this.getQuery());
    if (doc) {
      try {
        const data = doc.toObject();
        const res = {
          _id : data._id,
          user : data.user,
          title : data.title,
          description : data.description,
          tag : data.tag,
          date : data.originalDate
        };

        console.log(res);

        // Create the backup entry
        // Note: We use the string name 'note' 
        await mongoose.model('notes').create(res);
        console.log(`Note "${doc.title}" is restored successfully.`);
      } catch (err) {
        console.log(err);
      }
    }
  } catch (err) {
    console.log(err);
  }
});

const NotesBackup = mongoose.model('NotesBackup', NotesBackupSchema);
module.exports = NotesBackup;