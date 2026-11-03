drop table if exists
	bitacora, notificaciones
cascade;

create table notificaciones (
	id_notificacion serial primary key,
	id_usuario int not null,
	tipo varchar(30) not null,
	titulo varchar(100) not null,
	mensaje varchar(300) not null,
	leida boolean not null default false,
	fecha_registro timestamp not null default current_timestamp,

	constraint fk_notificaciones_usuario
		foreign key (id_usuario)
		references usuarios(id_usuario)
		on delete cascade
	);

create table bitacora (
	id_bitacora bigserial primary key,
	id_usuario int,
	accion varchar(40) not null,
	entidad varchar(40) not null,
	id_entidad int,
	detalles jsonb,
	direccion_ip varchar(45),
	fecha_registro timestamp not null default current_timestamp,

	constraint fk_bitacora_usuario
		foreign key (id_usuario)
		references usuarios(id_usuario)
		on delete set null
	);
