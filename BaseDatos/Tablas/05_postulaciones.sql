drop table if exists
	retroalimentacion_entrevista, entrevistas,
	historial_estados_postulacion, postulaciones, estados_postulacion
cascade;

create table estados_postulacion (
	id_estado smallint primary key,
	clave varchar(20) not null,
	nombre varchar(40) not null,
	es_final boolean not null,
	orden smallint not null,
	constraint uq_clave_estado unique (clave),
	constraint check_clave_estado check (clave in ('postulada', 'en_revision', 'entrevista', 'oferta', 'contratado', 'rechazada', 'retirada'))
	);

create table postulaciones (
	id_postulacion serial primary key,
	id_vacante int not null,
	id_egresado int not null,
	id_estado smallint not null,
	carta_presentacion text,
	fecha_postulacion timestamp not null default current_timestamp,
	fecha_actualizacion timestamp not null default current_timestamp,
	constraint uq_vacante_egresado unique (id_vacante, id_egresado),

	constraint fk_postulaciones_vacante
		foreign key (id_vacante)
		references vacantes(id_vacante),

	constraint fk_postulaciones_egresado
		foreign key (id_egresado)
		references egresados(id_egresado),

	constraint fk_postulaciones_estado
		foreign key (id_estado)
		references estados_postulacion(id_estado)
	);

create table historial_estados_postulacion (
	id_historial serial primary key,
	id_postulacion int not null,
	id_estado_anterior smallint,
	id_estado_nuevo smallint not null,
	id_usuario int not null,
	motivo varchar(255),
	fecha_cambio timestamp not null default current_timestamp,

	constraint fk_historial_postulacion
		foreign key (id_postulacion)
		references postulaciones(id_postulacion),

	constraint fk_historial_estado_anterior
		foreign key (id_estado_anterior)
		references estados_postulacion(id_estado),

	constraint fk_historial_estado_nuevo
		foreign key (id_estado_nuevo)
		references estados_postulacion(id_estado),

	constraint fk_historial_usuario
		foreign key (id_usuario)
		references usuarios(id_usuario)
	);

create table entrevistas (
	id_entrevista serial primary key,
	id_postulacion int not null,
	id_reclutador int not null,
	fecha_programada timestamp not null,
	tipo varchar(15) not null,
	lugar_o_enlace varchar(255),
	estatus varchar(15) not null,
	constraint check_tipo_entrevista check (tipo in ('telefonica', 'video', 'presencial')),
	constraint check_estatus_entrevista check (estatus in ('programada', 'realizada', 'cancelada')),

	constraint fk_entrevistas_postulacion
		foreign key (id_postulacion)
		references postulaciones(id_postulacion),

	constraint fk_entrevistas_reclutador
		foreign key (id_reclutador)
		references reclutadores(id_reclutador)
	);

create table retroalimentacion_entrevista (
	id_retroalimentacion serial primary key,
	id_entrevista int not null,
	calificacion smallint not null,
	recomendacion varchar(15) not null,
	comentarios text,
	fecha_registro timestamp not null default current_timestamp,
	constraint uq_entrevista_retroalimentacion unique (id_entrevista),
	constraint check_calificacion check (calificacion between 1 and 5),
	constraint check_recomendacion check (recomendacion in ('avanzar', 'en_espera', 'descartar')),

	constraint fk_retroalimentacion_entrevista
		foreign key (id_entrevista)
		references entrevistas(id_entrevista)
		on delete cascade
	);
