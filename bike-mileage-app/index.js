import { registerRootComponent } from 'expo';

// Must be imported at startup so the background location task is defined
// before the OS delivers locations to it.
import './src/tracking';
import App from './App';

registerRootComponent(App);
