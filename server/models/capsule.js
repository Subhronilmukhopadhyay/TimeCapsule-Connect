import { Schema, model } from "mongoose";
import { AUDIENCES } from "../utils/capsuleAccess.js";

/** The index behind "what is around me". Named in the query, because the database could pick a slower one. */
export const HERE_INDEX = { cells: 1, opens: -1 };

// Mongoose silently drops any field that is not listed here, so a new block
// property in the editor has to be added or it is lost on save.
const contentBlockSchema = new Schema ({
    type: { 
        type: String, 
        required: true,
    },
    children: {
        type: [Schema.Types.Mixed], 
        required: true,
    },
    url: {
        type: String,
    },
    name: {
        type: String,
    },
    // Percent of the writing column, or raw CSS such as '320px' in capsules
    // composed before v1.2.0, so it cannot be a plain Number.
    width: {
        type: Schema.Types.Mixed,
    },
    height: {
        type: Number,
    },
    // Text blocks and docked media.
    align: {
        type: String,
    },
    caption: {
        type: String,
    },
    // Free-positioned media, in pixels. `h` is also a docked custom height.
    x: {
        type: Number,
    },
    y: {
        type: Number,
    },
    w: {
        type: Number,
    },
    h: {
        type: Number,
    },
    // Docked media: left edge as a percent of the column, and width / height.
    offset: {
        type: Number,
    },
    ratio: {
        type: Number,
    },
    // Free-positioned media: distance from the text it belongs to, and the gap
    // it leaves in the text until it is moved away.
    dy: {
        type: Number,
    },
    space: {
        type: Number,
    },
    mime: {
        type: String,
    },
    size: {
        type: Number,
    },
}, { _id: false });

const capsuleSchema = new Schema ({
    _id: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    content: {
        type:[contentBlockSchema],
        default: [],
    },
    lastEdited: {
        type: Date,
        default: Date.now,
    },
    // Goes up with every save, so a save based on an older version is noticed.
    revision: {
        type: Number,
        default: 0,
    },
    inMaking: {
        type: Boolean,
        default: true,
    },
    locked: {
        type: Boolean,
        default: false,
    },
    lockDate: {
        type: Date,
    },
    lockLocation: {
        type: String,
    },
    // GeoJSON: longitude first.
    coordinates: {
        type: {
            type: String,
            enum: ['Point'],
            // default: 'Point'
        },
        coordinates: {
            type: [Number], // [lng, lat]
            default: undefined, // an empty list is not a place
            validate: {
                validator: function (val) {
                    return val.length === 2 &&
                        val[0] >= -180 && val[0] <= 180 &&  // lng
                        val[1] >= -90 && val[1] <= 90;     // lat
                },
                message: props => `${props.value} is not a valid [lng, lat] coordinate pair`
            }
        }
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    isCollab: {
        type: Boolean,
        default: false,
    },
    // Ids of the people below come from the PostgreSQL userlogin table.
    // Everyone except the owner who has joined live editing.
    collaborators: [Number],
    likes: [Number],
    bookmarks: [Number],
    // Readers who have opened a capsule at the place it was locked to.
    openedBy: [Number],
    owner: {
        type: Number,
        required: true,
    },
    // Who it is for once it is locked. See utils/capsuleAccess.js.
    audience: {
        type: String,
        enum: AUDIENCES,
    },

    // What lists and search need, worked out on every save. See utils/capsuleFacts.js.
    card: {
        type: new Schema({ excerpt: String, imageUrl: String }, { _id: false }),
    },
    // Missing in capsules of an older version until they are updated. See utils/capsuleUpdate.js.
    files: {
        type: [String],
        default: undefined,
    },
    searchKeys: {
        type: [String],
        default: undefined,
    },
    // When it opens, and its id. Drafts have none.
    opens: {
        type: String,
    },
    // The squares of the map its place is in. See utils/places.js.
    cells: {
        type: [String],
        default: undefined,
    },
})

// Lists for everyone. Each holds only what everyone may see, already in the order it is shown.
const forEveryone = { audience: 'everyone' };
capsuleSchema.index({ opens: -1 }, { partialFilterExpression: forEveryone });
capsuleSchema.index({ searchKeys: 1, opens: -1 }, { partialFilterExpression: forEveryone });
capsuleSchema.index({ owner: 1, opens: -1 }, { partialFilterExpression: forEveryone });
capsuleSchema.index(HERE_INDEX, { partialFilterExpression: { ...forEveryone, cells: { $exists: true } } });

// Lists of one person.
capsuleSchema.index({ owner: 1, lastEdited: -1, _id: -1 });
capsuleSchema.index({ collaborators: 1, lastEdited: -1, _id: -1 });
capsuleSchema.index({ bookmarks: 1, createdAt: -1, _id: -1 });

// Which capsules use a file, and which have to be opened by the scheduled job.
capsuleSchema.index({ files: 1 });
capsuleSchema.index({ lockDate: 1 }, { partialFilterExpression: { locked: true } });

const Capsule = model('Capsule', capsuleSchema);
export default Capsule;