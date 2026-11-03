drop table if exists
	vacantes_prestaciones, vacantes_habilidades, vacantes,
	prestaciones, categorias_vacantes
cascade;

create table categorias_vacantes (
	id_categoria serial primary key,
	nombre varchar(80) not null,
	constraint uq_nombre_categoria unique (nombre)
	);

create table prestaciones (
	id_prestacion serial primary key,
	nombre varchar(80) not null,
	constraint uq_nombre_prestacion unique (nombre)
	);

create table vacantes (
	id_vacante serial primary key,
	id_empresa int not null,
	id_sede int not null,
	id_reclutador int not null,
	id_categoria int not null,
	titulo varchar(120) not null,
	descripcion text not null,
	sueldo_min decimal(10,2),
	sueldo_max decimal(10,2),
	moneda char(3) not null default 'MXN',
	modalidad varchar(15) not null,
	tipo_contrato varchar(20) not null,
	estatus varchar(15) not null,
	fecha_publicacion timestamp,
	fecha_cierre date,
	fecha_registro timestamp not null default current_timestamp,
	constraint check_modalidad_vacante check (modalidad in ('presencial', 'remoto', 'hibrido')),
	constraint check_tipo_contrato check (tipo_contrato in ('tiempo_completo', 'medio_tiempo', 'practicas', 'por_proyecto')),
	constraint check_estatus_vacante check (estatus in ('borrador', 'publicada', 'pausada', 'cerrada')),
	constraint check_sueldos_validos check (sueldo_max >= sueldo_min),

	constraint fk_vacantes_empresa
		foreign key (id_empresa)
		references empresas(id_empresa),

	constraint fk_vacantes_sede
		foreign key (id_sede)
		references sedes_empresa(id_sede),

	constraint fk_vacantes_reclutador
		foreign key (id_reclutador)
		references reclutadores(id_reclutador),

	constraint fk_vacantes_categoria
		foreign key (id_categoria)
		references categorias_vacantes(id_categoria)
	);

create table vacantes_habilidades (
	id_vacante int,
	id_habilidad int,
	tipo_requisito varchar(12) not null,
	anios_minimos decimal(3,1),
	primary key (id_vacante, id_habilidad),
	constraint check_tipo_requisito check (tipo_requisito in ('obligatoria', 'deseable')),

	constraint fk_vacantes_habilidades_vacante
		foreign key (id_vacante)
		references vacantes(id_vacante)
		on delete cascade,

	constraint fk_vacantes_habilidades_habilidad
		foreign key (id_habilidad)
		references habilidades(id_habilidad)
	);

create table vacantes_prestaciones (
	id_vacante int,
	id_prestacion int,
	detalle varchar(150),
	primary key (id_vacante, id_prestacion),

	constraint fk_vacantes_prestaciones_vacante
		foreign key (id_vacante)
		references vacantes(id_vacante)
		on delete cascade,

	constraint fk_vacantes_prestaciones_prestacion
		foreign key (id_prestacion)
		references prestaciones(id_prestacion)
	);
