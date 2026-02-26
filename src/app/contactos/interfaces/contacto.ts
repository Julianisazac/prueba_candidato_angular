export interface Contacto {
  id:                number;
  identificacion:    string;
  nombre:            string;
  email:             string;
  telefono:          string;
  direccion:         string;
  notas:             string;
  entidad_id:        number;
  fecha_nacimiento:  string;
  creado_por:        string;
  updated_at?:       Date;
  created_at?:       Date;
}