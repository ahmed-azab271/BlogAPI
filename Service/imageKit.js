const ImageKit = require('imagekit');

const imageKit = new ImageKit(
{
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

const uploadImage = async (fileBuffer, folder, fileName) => 
{
  return new Promise((resolve, reject) => 
  {
    imageKit.upload({ file: fileBuffer, fileName, folder },(error, result) => 
      {
        if (error) 
          reject(error);
        else
          resolve(result);  
      }
    );
  });
};

const deleteImage = async (fileId) => 
{
  return new Promise((resolve, reject) => 
  {
    imageKit.deleteFile(fileId, (error, result) => 
    {
      if (error) 
        reject(error);
      else 
        resolve(result);
    });
  });
};

const getImageUrl = (fileId, transformations = {}) => 
{
  const transformString = Object.entries(transformations).map(([key, value]) => `${key}-${value}`).join(',');

  return imageKit.url(
  {
    path: `/${fileId}`,
    transformation: transformString ? [{ raw: transformString }] : [],
  });
};

module.exports = { uploadImage, deleteImage, getImageUrl };
