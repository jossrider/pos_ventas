import {v2 as cloudinary} from 'cloudinary'

export const UploadImageProvider={ 
 provide:'CLOUDINARY',
 useFactory: () => { 
    return cloudinary.config({
        cloud_name:process.env.CLOUUDINARY_NAME,
        api_key:process.env.CLOUUDINARY_API_KEY,
        api_secret: process.env.CLOUUDINARY_API_SECREY
    })
  }   
}