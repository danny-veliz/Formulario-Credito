<?php
/**
 * enviar.php — Procesa el formulario de solicitud de crédito (registro.html)
 * y envía dos correos a través de Microsoft 365 (SMTP autenticado):
 *      1) Notificación interna al personal de la Cooperativa.
 *      2) Confirmación de "requerimiento recibido" al solicitante.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *  CONFIGURACIÓN DE CORREO
 * ─────────────────────────────────────────────────────────────────────────
 *  El envío se hace por el servidor Zimbra de la Cooperativa
 *  (181.198.70.65:587, STARTTLS) con la cuenta institucional notificaciones@.
 *  Como se conecta por IP, el certificado TLS no coincide, por lo que se
 *  relaja la verificación del certificado (ver $mail->SMTPOptions).
 *
 *  ⚠️ PENDIENTE EN EL SERVIDOR (lo configura Sistemas) para que funcione desde el web:
 *    1. Firewall: permitir la salida del servidor web hacia 181.198.70.65:587
 *       (hoy Apache da "Connection refused"; por consola/CLI sí conecta).
 *    2. Zimbra split-domain: que notificaciones@ entregue a los buzones internos
 *       @cooplosandeslatinos.fin.ec que están en Microsoft 365
 *       (hoy rebota con "loops back to myself").
 * ─────────────────────────────────────────────────────────────────────────
 */

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

require "PHPMailer/src/Exception.php";
require "PHPMailer/src/PHPMailer.php";
require "PHPMailer/src/SMTP.php";

/* ═════════════════════════════════════════════════════════════════════════
   1) CONFIGURACIÓN  —  ajusta ÚNICAMENTE estos valores
   ═════════════════════════════════════════════════════════════════════════ */

// --- Cuenta de Gmail que ENVÍA los correos (para el test público en Render) ---
// En Render se usa Gmail porque el servidor Zimbra no acepta conexiones externas.
$SMTP_HOST = "smtp.gmail.com";                            // SMTP de Gmail
$SMTP_PORT = 587;                                          // STARTTLS
$SMTP_USER = "dannyveliz012@gmail.com";                   // cuenta de Gmail (remitente)
$SMTP_PASS = "zzjdtltcjnrxzuwi";                          // App Password (NO la contraseña normal)

// --- Destinatario INTERNO de las solicitudes (personal de la Cooperativa) ---
$DEST_INTERNO        = "dveliz@cooplosandeslatinos.fin.ec";
$DEST_INTERNO_NOMBRE = "Sistemas";

// (Opcional) Destinatario alterno para inversiones a plazo fijo (interes == "I")
$DEST_INVERSIONES    = "servicioalcliente@cooplosandeslatinos.fin.ec";

// --- reCAPTCHA: clave SECRETA (la del servidor, distinta a la data-sitekey del HTML) ---
$RECAPTCHA_SECRET = "6LdPLs0oAAAAAAGYYVXPPLj3dhhe6zPZU1q1-AaY";

// --- Diagnóstico SMTP: poner en true SOLO para depurar; false en producción ---
$SMTP_DEBUG = true;   // ⚠️ PRIMERA PRUEBA: ponlo en false una vez confirmado que funciona


/* ═════════════════════════════════════════════════════════════════════════
   2) HELPERS
   ═════════════════════════════════════════════════════════════════════════ */

/** Devuelve un valor de $_POST ya recortado (o cadena vacía). */
function pv($clave) {
    return isset($_POST[$clave]) ? trim($_POST[$clave]) : '';
}

/** Igual que pv() pero escapando HTML, para insertar de forma segura en el correo. */
function pe($clave) {
    return htmlspecialchars(pv($clave), ENT_QUOTES, 'UTF-8');
}

/** Valida el reCAPTCHA contra Google usando cURL (con respaldo file_get_contents). */
function validarRecaptcha($secret, $response, $ip) {
    if ($response === '') return false;

    $endpoint = "https://www.google.com/recaptcha/api/siteverify";
    $datos = http_build_query([
        'secret'   => $secret,
        'response' => $response,
        'remoteip' => $ip,
    ]);

    $raw = false;
    if (function_exists('curl_init')) {
        $ch = curl_init($endpoint);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $datos);
        curl_setopt($ch, CURLOPT_TIMEOUT, 15);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
        $raw = curl_exec($ch);
        curl_close($ch);
    }
    // Respaldo por si cURL no está disponible
    if ($raw === false && ini_get('allow_url_fopen')) {
        $raw = @file_get_contents($endpoint . '?' . $datos);
    }
    if ($raw === false) return false;

    $json = json_decode($raw);
    return ($json && isset($json->success) && $json->success === true);
}

/** Imprime una página de resultado limpia (éxito o error) y termina. */
function mostrarResultado($ok, $mensaje) {
    if (!headers_sent()) {
        header('Content-Type: text/html; charset=UTF-8');
    }
    $titulo = $ok ? "Solicitud enviada" : "No se pudo enviar";
    $clase  = $ok ? "text-success" : "text-danger";
    $t = htmlspecialchars($titulo, ENT_QUOTES, 'UTF-8');
    $m = htmlspecialchars($mensaje, ENT_QUOTES, 'UTF-8');
    echo <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>$t</title>
    <link rel="stylesheet" href="assets/bootstrap/css/bootstrap.min.css">
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
    <div class="container-fluid header">
        <div class="row">
            <div class="col-md-6"><img class="img-responsive show" src="assets/img/logo.png"></div>
            <div class="col-md-6"><h1 class="text-center $clase headerT">$t</h1></div>
        </div>
    </div>
    <div class="container">
        <div class="row">
            <div class="col-md-12" style="padding:40px 0;">
                <p class="text-center" style="font-size:18px;">$m</p>
                <p class="text-center"><a class="btn btn-primary" href="registro.html">Volver al formulario</a></p>
            </div>
        </div>
    </div>
</body>
</html>
HTML;
    exit;
}


/* ═════════════════════════════════════════════════════════════════════════
   3) VALIDACIÓN DE ENTRADA
   ═════════════════════════════════════════════════════════════════════════ */

// NOTA: 'g-recaptcha-response' se omite en este deploy de PRUEBA (reCAPTCHA deshabilitado).
$camposRequeridos = ['nombre', 'email', 'telefono', 'cedula', 'autorizacion', 'interes'];
foreach ($camposRequeridos as $campo) {
    if (pv($campo) === '') {
        mostrarResultado(false, "Faltan datos obligatorios. Por favor complete todo el formulario y acepte la verificación.");
    }
}

if (!filter_var(pv('email'), FILTER_VALIDATE_EMAIL)) {
    mostrarResultado(false, "El correo electrónico ingresado no es válido.");
}

// reCAPTCHA DESHABILITADO en este deploy de PRUEBA (el dominio de Render no está
// registrado en la consola de reCAPTCHA). En el servidor de producción va ACTIVO.
// $ipUsuario = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
// if (!validarRecaptcha($RECAPTCHA_SECRET, pv('g-recaptcha-response'), $ipUsuario)) {
//     mostrarResultado(false, "No se pudo validar el reCAPTCHA. Marque la casilla \"No soy un robot\" e intente nuevamente.");
// }


/* ═════════════════════════════════════════════════════════════════════════
   4) COMPOSICIÓN DE LOS CORREOS
   ═════════════════════════════════════════════════════════════════════════ */

$time = time();

// --- (1) Cuerpo del correo INTERNO (para el personal) ---
$cuerpo  = "<p><b>(AD) Datos del Solicitante</b></p>";
$cuerpo .= "<b>Fecha: </b>" . date("d-m-Y H:i:s", $time) . "<br>";
$cuerpo .= "<b>Es socio: </b>" . pe('optionsRadios') . "<br>";
$cuerpo .= "<b>Interesado en: </b>" . pe('interes') . "<br>";
$cuerpo .= "<b>Destino de fondos: </b>" . pe('destino') . "<br>";
$cuerpo .= "<b>Monto: </b>" . pe('monto') . "<br>";
$cuerpo .= "<b>Agencia: </b>" . pe('agencia') . "<br>";
$cuerpo .= "<b>Nombre: </b>" . pe('nombre') . " " . pe('apellido') . "<br>";
$cuerpo .= "<b># Cédula: </b>" . pe('cedula') . "<br>";
$cuerpo .= "<b>Fecha de Nacimiento: </b>" . pe('fecnac') . "<br>";
$cuerpo .= "<b>Email: </b>" . pe('email') . "<br>";
$cuerpo .= "<b>Teléfono: </b>" . pe('telefono') . "<br>";
$cuerpo .= "<b>País: </b>" . pe('pais') . "<br>";
$cuerpo .= "<b>Provincia: </b>" . pe('provincia') . "<br>";
$cuerpo .= "<b>Ciudad: </b>" . pe('ciudad') . "<br>";
$cuerpo .= "<b>Dirección: </b>" . pe('direccion') . "<br>";
$cuerpo .= "<b>Actividad Laboral: </b>" . pe('actividad') . "<br>";
$cuerpo .= "<b>Nombre de negocio o empresa donde trabaja: </b>" . pe('negocio') . "<br>";
$cuerpo .= "<b>Dirección del negocio o lugar donde trabaja: </b>" . pe('direccion2') . "<br>";
$cuerpo .= "<b>Tiempo del negocio o tiempo laboral: </b>" . pe('tiempo') . " años.<br>";
$cuerpo .= "<b>Ingresos Aproximados: </b>" . pe('ingresos') . "<br>";

// --- (2) Cuerpo del correo de CONFIRMACIÓN (para el solicitante) ---
$nombreSolic = pe('nombre');
$cuerpo2 = "<table width='647px' border='0' align='center' cellpadding='0' cellspacing='0' bgcolor='#FFFFFF'>
<tr style='height:120px;'>
    <td align='center' style='padding:5px; border-style: solid; border-width: 1px; border-color: #949494; border-bottom-width:0px'><font size='6' face='Arial'><b>Su requerimiento fue recibido</b></font></td>
</tr>
<tr>
    <td style='width:647px; background-color:#E6E3E3; padding:15px; border-style:solid; border-width: 1px; border-color:#949494'>
        <table width='615px' border='0' align='center' cellpadding='0' cellspacing='0' style='background-color:#FFFFFF; font-family:sans-serif; color:#000000;'>
        <tr>
            <td style='width:615px; padding:30px 45px;' colspan='3'><div>Hola, $nombreSolic :
            <p>Su requerimiento fue recibido.<p>Un representante de la Cooperativa se contactará con usted lo antes posible.</div></td>
        </tr>
        <tr>
            <td style='padding:10px; background-color:#E6E3E3; font-size:80%;' colspan='3'><div>Este mensaje se ha generado automáticamente. No lo responda.<br></div></td>
        </tr>
        </table>
    </td>
</tr>
</table>";

// Destinatario interno según el tipo de interés
$destinoInterno = (pv('interes') === "I") ? $DEST_INVERSIONES : $DEST_INTERNO;


/* ═════════════════════════════════════════════════════════════════════════
   5) ENVÍO (dos correos independientes: si uno falla, el otro se intenta igual)
   ═════════════════════════════════════════════════════════════════════════ */

$mail = new PHPMailer(true);
$erroresEnvio = [];
$okInterno = false;

// Configuración común de la conexión SMTP (Microsoft 365)
$mail->CharSet    = 'UTF-8';
$mail->isSMTP();
$mail->Host       = $SMTP_HOST;
$mail->Port       = $SMTP_PORT;
$mail->SMTPAuth   = true;
$mail->Username   = $SMTP_USER;
$mail->Password   = $SMTP_PASS;
$mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
$mail->SMTPDebug  = $SMTP_DEBUG ? SMTP::DEBUG_SERVER : SMTP::DEBUG_OFF;
$mail->Timeout    = 20;   // segundos: evita que se quede colgado si el servidor no responde
// Conexión por IP: el certificado no coincide con la dirección -> relajar verificación
$mail->SMTPOptions = [
    'ssl' => [
        'verify_peer'       => false,
        'verify_peer_name'  => false,
        'allow_self_signed' => true,
    ],
];

try {
    // El remitente DEBE ser la misma cuenta autenticada
    $mail->setFrom($SMTP_USER, "Cooperativa Los Andes Latinos");
} catch (Exception $e) {
    mostrarResultado(false, "Error de configuración del remitente: " . $mail->ErrorInfo);
}

// ---- Correo (1): notificación interna ----
try {
    $mail->clearAllRecipients();
    $mail->addAddress($destinoInterno, $DEST_INTERNO_NOMBRE);
    // Para que el personal pueda responder directamente al solicitante:
    $mail->addReplyTo(pv('email'), pv('nombre') . ' ' . pv('apellido'));
    $mail->isHTML(true);
    $mail->Subject = "Solicitud recibida a través del website";
    $mail->Body    = $cuerpo;
    $mail->AltBody = trim(strip_tags(str_ireplace(['<br>', '</p>'], "\n", $cuerpo)));
    $mail->send();
    $okInterno = true;
} catch (Exception $e) {
    $erroresEnvio[] = "notificación interna (" . $mail->ErrorInfo . ")";
    error_log("[FormularioCredito] Fallo correo interno: " . $mail->ErrorInfo);
}

// ---- Correo (2): confirmación al solicitante ----
try {
    $mail->clearAllRecipients();
    $mail->clearReplyTos();
    $mail->addAddress(pv('email'), 'Solicitante');
    $mail->isHTML(true);
    $mail->Subject = "Requerimiento recibido a través del website";
    $mail->Body    = $cuerpo2;
    $mail->AltBody = "Hola " . pv('nombre') . ". Su requerimiento fue recibido. Un representante de la Cooperativa se contactará con usted lo antes posible.";
    $mail->send();
} catch (Exception $e) {
    $erroresEnvio[] = "confirmación al solicitante (" . $mail->ErrorInfo . ")";
    error_log("[FormularioCredito] Fallo correo solicitante: " . $mail->ErrorInfo);
}


/* ═════════════════════════════════════════════════════════════════════════
   6) RESULTADO
   ═════════════════════════════════════════════════════════════════════════ */

// El envío es "exitoso" para el usuario mientras la Cooperativa reciba la
// solicitud (correo interno). El correo de cortesía es secundario.
if ($okInterno) {
    mostrarResultado(true, "Su solicitud fue enviada correctamente. Un representante de la Cooperativa se contactará con usted lo antes posible.");
} else {
    mostrarResultado(false, "No se pudo enviar la solicitud en este momento. Por favor intente más tarde o comuníquese con la Cooperativa. Detalle técnico: " . implode(' | ', $erroresEnvio));
}
