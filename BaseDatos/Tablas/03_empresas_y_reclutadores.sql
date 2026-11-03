drop table if exists
	reclutadores, sedes_empresa, empresas
cascade;

create table empresas (
	id_empresa serial primary key,
	nombre varchar(120) not null,
	rfc varchar(13) not null,
	industria varchar(80),
	descripcion text,
	enlace_logo varchar(255),
	sitio_web varchar(255),
	estatus varchar(15) not null,
	fecha_registro timestamp not null default current_timestamp,
	constraint uq_rfc_empresa unique (rfc),
	constraint check_estatus_empresa check (estatus in ('pendiente', 'verificada', 'suspendida'))
	);

create table sedes_empresa (
	id_sede serial primary key,
	id_empresa int not null,
	nombre varchar(80) not null,
	direccion varchar(255),
	ciudad varchar(80) not null,
	estado varchar(80) not null,
	pais varchar(60) not null default 'Mexico',
	es_matriz boolean not null default false,

	constraint fk_sedes_empresa_empresa
		foreign key (id_empresa)
		references empresas(id_empresa)
		on delete cascade
	);

create table reclutadores (
	id_reclutador serial primary key,
	id_usuario int not null,
	id_empresa int not null,
	nombres varchar(100) not null,
	apellidos varchar(100) not null,
	puesto varchar(80),
	telefono varchar(20),
	constraint uq_usuario_reclutador unique (id_usuario),

	constraint fk_reclutadores_usuario
		foreign key (id_usuario)
		references usuarios(id_usuario)
		on delete cascade,

	constraint fk_reclutadores_empresa
		foreign key (id_empresa)
		references empresas(id_empresa)
	);
