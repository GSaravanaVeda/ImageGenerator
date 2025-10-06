# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Environment Variables

This project reads the OpenAI API key from an environment variable named `REACT_APP_OPENAI_API_KEY`.

- Create a local `.env` file in the project root and add:

```env
REACT_APP_OPENAI_API_KEY=your_openai_api_key_here
```

- For security, `.env` is ignored by git. Don't commit your real API key. Use `.env.example` as a template instead.

If you need to change where the key is read from, update the fetch call in `src/Components/ImageGenerator/ImageGenerator.jsx`.

## Using Google Gemini / Generative API

This project can call either OpenAI or Google (Gemini/Generative) endpoints depending on environment variables.

- Set provider in `.env`:

```env
REACT_APP_PROVIDER=google
REACT_APP_OPENAI_API_KEY=<your_google_api_key_or_oauth_token>
# REACT_APP_GOOGLE_ENDPOINT=https://generativelanguage.googleapis.com/v1/images:generate
```

- Important: Many Google Generative APIs require OAuth or a service-account token (Bearer token). Passing a raw API key as a Bearer token may fail. If you see authentication errors from Google, you'll need to use a service account and obtain an access token.

If you prefer OpenAI, set `REACT_APP_PROVIDER=openai` and provide an OpenAI key starting with `sk-` in `REACT_APP_OPENAI_API_KEY`.

## Local proxy for Google Generative API (recommended)

Some Google Generative endpoints require OAuth/service-account tokens and will block browser requests due to CORS. To use Google Gemini/Generative reliably in development, run the local proxy which exchanges a service account for an access token and forwards requests.

1. Create a Google service account and download the JSON key file. Keep it out of source control.
2. Install server dependencies and start the proxy:

```powershell
npm install
npm run server
```

3. The proxy listens on port 4000 by default. Point your frontend to the proxy by setting `REACT_APP_GOOGLE_ENDPOINT` to `http://localhost:4000/api/generate-image` in `.env`.

Note: The proxy uses `google-auth-library` to obtain an access token from your service-account credentials. For production, host this proxy securely (not in the client). 
