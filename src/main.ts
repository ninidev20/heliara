import { mount } from 'svelte';
import App from './interfaz/App.svelte';
import './interfaz/estilo.css';
mount(App, { target: document.getElementById('app')! });
