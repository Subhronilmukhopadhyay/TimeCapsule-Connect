import { Schema, model } from "mongoose";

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
    // 👇 GeoJSON-compatible coordinates for geospatial queries
    coordinates: {
        type: {
            type: String,
            enum: ['Point'],
            // default: 'Point'
        },
        coordinates: {
            type: [Number], // [lng, lat]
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
        index: true
    },
})

// 👇 Geospatial index for coordinates
capsuleSchema.index({ coordinates: '2dsphere' }, { sparse: true }); 

const Capsule = model('Capsule', capsuleSchema);
export default Capsule;