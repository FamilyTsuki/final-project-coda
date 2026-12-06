import { useEffect, useRef, useState, type Ref } from 'react'
import { Atmosphere, ROOMS, type Room } from './decor2d/rooms'

type Scene = Room | 'accueil'

function sceneFor(pathname: string): Scene {
  if (pathname === '/') {
    return 'accueil'
  }
  if (['/login', '/register', '/verify'].includes(pathname)) {
    return 'sas'
  }
  if (/^\/(panier|commande|factures)(\/|$)/.test(pathname)) {
    return 'expeditions'
  }
  const rooms: Record<string, Room> = {
    '/profil': 'dortoirs',
    '/planning': 'commandement',
    '/contact': 'radio',
    '/journal': 'archives',
    '/moniteur': 'machines',
  }
  return rooms[pathname] ?? 'superviseur'
}

const GATE = { x: 820, y: 640 }

