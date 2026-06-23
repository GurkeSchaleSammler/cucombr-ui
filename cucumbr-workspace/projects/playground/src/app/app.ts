import { Component } from '@angular/core';
import {Button, Card, EmptyState, Input, Loader} from 'cucumbr';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    Card,
    Button,
    Input,
    Loader,
    EmptyState

  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
