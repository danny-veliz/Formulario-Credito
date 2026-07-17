/*Funciones para calculos de ahorro*/
function calculatasa() 
{
	var tipo = window.document.getElementById('tipo_inversion').value;
        var plazo = parseFloat(window.document.getElementById('numero_plazo').value);
	var monto = parseFloat(window.document.getElementById('valor_capital').value);

	if(tipo=='1') {
	        //var plazo = parseFloat(window.document.getElementById('numero_plazo').value);
		//var monto = parseFloat(window.document.getElementById('valor_capital').value);	
		//90 dias
		if(monto >= 100 && monto <=5000 && plazo >= 30 && plazo <=60) {
			window.document.getElementById('tasa').value=3.05;
		} else if(monto >= 5001 && monto <=10000 && plazo >= 30 && plazo <= 60) {
			window.document.getElementById('tasa').value=3.05;
		} else  if(monto >= 10001 && plazo >= 30 && plazo <= 60) {
			window.document.getElementById('tasa').value=3.10;
                } else  if(monto >= 100 && monto <=5000 && plazo >= 61 && plazo <=90) {
			window.document.getElementById('tasa').value=6.05;
		} else if(monto >= 5001 && monto <=10000 && plazo >= 61 && plazo <= 90) {
			window.document.getElementById('tasa').value=6.05;
		} else  if(monto >= 10001 && plazo >= 61 && plazo <= 90) {
			window.document.getElementById('tasa').value=6.10;
                } else  if(monto >= 100 && monto <=5000 && plazo >= 91 && plazo <= 120) {
			window.document.getElementById('tasa').value=7.55;
		} else if(monto >= 5001 && monto <=10000 && plazo >= 91 && plazo <= 120) {
			window.document.getElementById('tasa').value=7.80;
		} else if(monto >= 10001 && plazo >= 91 && plazo <= 120) {
			window.document.getElementById('tasa').value=8.30;
			//120 dias
		} else if(monto >= 100 && monto <=5000 && plazo >= 121 && plazo <=179) {
			window.document.getElementById('tasa').value=7.80;
		} else if(monto >= 5001 && monto <=10000 && plazo >= 121 && plazo <=179) {
			window.document.getElementById('tasa').value=8.05;
		} else if(monto >= 10001 && plazo >= 121 && plazo <=179) {
			window.document.getElementById('tasa').value=8.80;
			//180 dias
		} else if(monto >= 100 && monto <=5000 && plazo >= 180 && plazo <=360) {
			window.document.getElementById('tasa').value=8.05;
		} else if(monto >= 5001 && monto <=10000 && plazo >= 180 && plazo <=360) {
			window.document.getElementById('tasa').value=8.30;
		} else if(monto >= 10001 && plazo >= 180 && plazo <=360) {
			window.document.getElementById('tasa').value=9.30;
			//361 dias
		} else if(monto >= 100 && monto <=5000 && plazo >= 361) {
			window.document.getElementById('tasa').value=8.50;
		} else if(monto >= 5001 && monto <=10000 && plazo >= 361) {
			window.document.getElementById('tasa').value=8.80;
		} else if(monto >= 10001 && plazo >= 361) {
			window.document.getElementById('tasa').value=9.80;
		} else {
			window.document.getElementById('tasa').value=0;
			//alert("El monto mínimo debe de ser $100 y el plazo mínimo 90 días")
		}
	}
}
function calcular() 
{
	if (window.document.getElementById('valor_capital').value != '' && window.document.getElementById('tasa').value != '' && window.document.getElementById('numero_plazo').value != '') {
		if (window.document.getElementById('tasa').value!=0){
		window.document.getElementById('tablaresumen').style.display='block';
		var total = (parseFloat(window.document.getElementById('valor_capital').value) * parseFloat(window.document.getElementById('tasa').value) * parseFloat(window.document.getElementById('numero_plazo').value))/36000;
		//alert(total);
		window.document.getElementById('resultadofinal').innerHTML = formato(total,2);
		ret = total*0.02;
		//ret = total;

		window.document.getElementById('resultadoret').innerHTML = "- "+formato(ret,2);
		window.document.getElementById('resultadonet').innerHTML = formato(total - ret,2);
		cap = parseFloat(window.document.getElementById('valor_capital').value);
		tot = cap+(total - ret);
		window.document.getElementById('totalresultado').innerHTML = formato(tot,2);
		} else{
			alert("Los montos y dias validos son : \n Desde $100.00 en adelante y desde 30 días en adelante.")
		}
	} else {
		alert('Debe llenar todos los datos');
	}
	/*if(window.document.getElementById('tipo_inversion').value == 1) {
		window.document.getElementById('mensajeplazo').style.display='block';
	} else {
		window.document.getElementById('mensajeplazo').style.display='none';
	}*/
}

/******************************************************************************/
/*
Funciones para calculos de crÃ©dito
*/
function validaCaptcha(){
	var response = grecaptcha.getResponse();

	if(response.length == 0)
    	alert("Tiene que ingresar todos los datos requeridos");
    	return false;	
}

function formato(number, precision) {
  var factor = Math.pow(10, precision);
  return Math.round(number * factor) / factor;
}

function cuadroamortizacion(form)
{
	error=false;
	if (window.document.getElementById('segmento').value != '' && window.document.getElementById('capital').value != '' && window.document.getElementById('meses').value != '') {
		
		/*
        if (window.document.getElementById('segmento').value == 25.5 && window.document.getElementById('capital').value > 1000) {alert ("El monto solicitado debe ser menor o igual a $ 1,000.00 para el tipo de crédito escojido"); error = true;
        }else if (window.document.getElementById('segmento').value == 23 && (window.document.getElementById('capital').value < 1001 || window.document.getElementById('capital').value > 10000)) {alert ("El monto solicitado debe estar entre $ 1,001.00 y $ 10,000.00 para el tipo de crédito escojido"); error=true;
        }else if (window.document.getElementById('segmento').value == 21.5 && (window.document.getElementById('capital').value < 10001 || window.document.getElementById('capital').value > 100000)) {alert ("El monto solicitado debe estar entre $ 10,001.00 y $ 100,000.00 para el tipo de crédito escojido"); error=true;
    	}else if (window.document.getElementById('segmento').value == 18.8 && window.document.getElementById('capital').value <= 100000) {alert ("El monto solicitado debe ser hasta $ 100,000.00 para el tipo de crédito escojido"); error=true;
    	}else if (window.document.getElementById('meses').value < 6 || window.document.getElementById('meses').value > 60 ) {alert ("El plazo en meses debe ser entre 6 y 60 meses"); error=true;}
		*/
		if (window.document.getElementById('segmento').value == 25.0 && window.document.getElementById('capital').value > 1000) {alert ("El monto solicitado debe ser menor o igual a $ 1,000.00 para el tipo de crédito escojido"); error = true;
        }else if (window.document.getElementById('segmento').value == 22 && (window.document.getElementById('capital').value < 1001 || window.document.getElementById('capital').value > 10000)) {alert ("El monto solicitado debe estar entre $ 1,001.00 y $ 10,000.00 para el tipo de crédito escojido"); error=true;
        }else if (window.document.getElementById('segmento').value == 20.0 && (window.document.getElementById('capital').value < 10001 || window.document.getElementById('capital').value > 100000)) {alert ("El monto solicitado debe estar entre $ 10,001.00 y $ 100,000.00 para el tipo de crédito escojido"); error=true;
    	//}else if (window.document.getElementById('segmento').value == 18.8 && window.document.getElementById('capital').value <= 100000) {alert ("El monto solicitado debe ser hasta $ 100,000.00 para el tipo de crédito escojido"); error=true;
		}else if (window.document.getElementById('segmento').value == 17.88 &&  (window.document.getElementById('capital').value < 500 || window.document.getElementById('capital').value > 10000) ) {alert ("El monto solicitado debe estar entre $ 500.00 y $ 10,000.00 para el tipo de crédito escojido"); error=true;
    	}else if (window.document.getElementById('meses').value < 6 || window.document.getElementById('meses').value > 60 ) {alert ("El plazo en meses debe ser entre 6 y 60 meses"); error=true;}

		

   		if (!error){
   			if(window.document.getElementById('sistema').value=='Frances') {
				cuadroamortizacionfrances(form);
			} else if(window.document.getElementById('sistema').value=='Aleman') {
				cuadroamortizacionaleman(form);
			}
		}
	} else {
		alert('Debe llenar todos los datos');
	}
}
function cuadroamortizacionfrances(form) {
    int=Number(form.int1.value);
    princ =Number(form.capital.value);
    intRate = (int/100) / 12;
    months=Number(form.meses.value);
      
	var totalcapital = 0;
	var totalinteres = 0;
	var totalcapint = 0;
	var totalsaldocap = 0;
	var totaldesgravam = 0;
	var totalcuota_desg = 0;

      //cuota = Math.floor((princ*intRate)/(1-Math.pow(1+intRate,(-1*months)))*100)/100;
    //cuota = formato((princ*intRate)/(1-Math.pow(1+intRate,(-1*months))),3);
    cuota = formato(princ*(intRate*(Math.pow(1+intRate,months))/(Math.pow(1+intRate,months)-1)),3);
    txtcuadro="<thead><tr><th>Cuota #</th><th>Capital</th><th>Interés </th><th>Desgravamen</th><th>Valor a Pagar </th><th>Saldo Capital</th></tr></thead>";
    txtcuadro+="<tbody>";
        
    capitalpendiente=princ;
    //desgravamen = formato(capitalpendiente * 0.00036,3);
    
	window.document.getElementById('tablaresumencred').style.display='block';
    window.document.getElementById('tablaamortizacion').style.display='block';
	
    for (i=1;i<=months;i++) {

		 desgravamen = formato(capitalpendiente * 0.00140,2);
		
		intereses=formato(capitalpendiente * intRate,2);
        amortizacion=formato(cuota-intereses,3);
        capitalpendiente=formato(capitalpendiente-amortizacion,3);
       
        cuota_desg = formato(cuota + desgravamen,3);
        txtcuadro+="<tr><td>"+i+"</td><td> $ "+amortizacion+"</td><td> $ "+intereses+"</td><td> $ "+desgravamen+"</td><td> $ "+cuota_desg+"</td><td> $ "+capitalpendiente+"</td></tr>";
   
		totalcapital = formato(totalcapital + amortizacion,3);
		totalinteres = formato(totalinteres + intereses,3);
		totalcapint = formato(totalcapint + cuota,3);
		totalsaldocap = formato(capitalpendiente,3);
		totaldesgravam = formato(totaldesgravam + desgravamen,3);
		totalcuota_desg = formato(totalcuota_desg + cuota_desg,3);
		
		
		
	
		
		
		
    }
	
	    //añadido 07 abril 2021
	    var totalcapitalF = 0;
		var totalinteresF = 0;
		var totalcapintF = 0;
		var totalsaldocapF = 0;
		var totaldesgravamF = 0;
		var totalcuota_desgF = 0;
		
		totalcapitalF = formato(totalcapital,2);
		totalinteresF = formato(totalinteres,2);
		totalcapintF = formato(totalcapint,2);
		totalsaldocapF = formato(capitalpendiente,2);
		totaldesgravamF = formato(totaldesgravam,2);
		totalcuota_desgF = formato(totalcuota_desg,2);
		//fin 
		

    txtcuadro+="</tbody><caption class=text-primary>TABLA DE AMORTIZACIÓN</caption><tfoot class=bold>";
    //txtcuadro+="<tr><td>TOTAL</td><td> $ "+totalcapital+"</td><td> $ "+totalinteres+"</td><td> $ "+totaldesgravam+"</td><td> $ "+totalcuota_desg+"</td><td> $ "+totalsaldocap+"</td></tr>";
	txtcuadro+="<tr><td>TOTAL</td><td> $ "+totalcapitalF+"</td><td> $ "+totalinteresF+"</td><td> $ "+totaldesgravamF+"</td><td> $ "+totalcuota_desgF+"</td><td> $ "+totalsaldocapF+"</td></tr>";
    txtcuadro+="</tfoot></table>";
	
	window.document.getElementById('monto_financiado').innerHTML='$ '+ formato(window.document.getElementById('capital').value,2);
	window.document.getElementById('monto_liquidado').innerHTML='$ '+ formato(window.document.getElementById('capital').value,2);
	window.document.getElementById('monto_intereses').innerHTML='$ '+ totalinteres;
	window.document.getElementById('monto_seguro').innerHTML='$ '+ totaldesgravam;
	montointseg = totalinteres + totaldesgravam;
	window.document.getElementById('monto_intseg').innerHTML='$ '+ montointseg;
	montocapcarga = formato(princ + montointseg,2);
	window.document.getElementById('monto_capcarga').innerHTML='$ '+ montocapcarga;
	window.document.getElementById('amortizacion').innerHTML = txtcuadro;
}     

function cuadroamortizacionaleman(form) {
    
    int=Number(form.int1.value);
    princ =Number(form.capital.value);
    intRate = (int/100) ;
    months=Number(form.meses.value);
      
	var totalcapital = 0;
	var totalinteres = 0;
	var totalcapint = 0;
	var totalsaldocap = 0;
	var totaldesgravam = 0;
	var totalcuota_desg = 0;

    //cuota = Math.floor((princ*intRate)/(1-Math.pow(1+intRate,(-1*months)))*100)/100;
    //cuota = formato((princ*intRate)/(1-Math.pow(1+intRate,(-1*months))),3);
    txtcuadro="<thead><tr><th>Cuota #</th><th>Capital</th><th>Interés </th><th>Desgravamen</th><th>Valor a Pagar </th><th>Saldo Capital</th></tr></thead>";
    txtcuadro+="<tbody>";
        
    capitalpendiente=princ;
    
	window.document.getElementById('tablaresumencred').style.display='block';
    window.document.getElementById('tablaamortizacion').style.display='block';
	
    for (i=1;i<=months;i++) {

		intereses=formato(((capitalpendiente * intRate)*30)/360,3);
        amortizacion=formato(princ / months,3);
        capitalpendiente=formato(capitalpendiente-amortizacion,3);
        cuota = formato(amortizacion + intereses,3);
        //desgravamen = formato(capitalpendiente * 0.00036,3);
        desgravamen = formato(capitalpendiente * 0.00140,2);
        cuota_desg = formato(cuota + desgravamen,3);
        txtcuadro+="<tr><td>"+i+"</td><td> $ "+amortizacion+"</td><td> $ "+intereses+"</td><td> $ "+desgravamen+"</td><td> $ "+cuota_desg+"</td><td> $ "+capitalpendiente+"</td></tr>";
   
      	totalcapital = formato(totalcapital + amortizacion,3);
		totalinteres = formato(totalinteres + intereses,3);
		totalcapint = formato(totalcapint + cuota,3);
		totalsaldocap = formato(capitalpendiente,2);
		totaldesgravam = formato(totaldesgravam + desgravamen,3);
		totalcuota_desg = formato(totalcuota_desg + cuota_desg,3);
    }
	
	
	    //añadido 07 abril 2021
	    var totalcapitalF = 0;
		var totalinteresF = 0;
		var totalcapintF = 0;
		var totalsaldocapF = 0;
		var totaldesgravamF = 0;
		var totalcuota_desgF = 0;
		
		totalcapitalF = formato(totalcapital,2);
		totalinteresF = formato(totalinteres,2);
		totalcapintF = formato(totalcapint,2);
		totalsaldocapF = formato(capitalpendiente,2);
		totaldesgravamF = formato(totaldesgravam,2);
		totalcuota_desgF = formato(totalcuota_desg,2);
		//fin 

    txtcuadro+="</tbody><caption class=text-primary>TABLA DE AMORTIZACIÓN</caption><tfoot class=bold>";
    //txtcuadro+="<tr><td>TOTAL</td><td> $ "+totalcapital+"</td><td> $ "+totalinteres+"</td><td> $ "+totaldesgravam+"</td><td> $ "+totalcuota_desg+"</td><td> $ "+totalsaldocap+"</td></tr>";
	txtcuadro+="<tr><td>TOTAL</td><td> $ "+totalcapitalF+"</td><td> $ "+totalinteresF+"</td><td> $ "+totaldesgravamF+"</td><td> $ "+totalcuota_desgF+"</td><td> $ "+totalsaldocapF+"</td></tr>";
    txtcuadro+="</tfoot></table>";
	
	window.document.getElementById('monto_financiado').innerHTML='$ '+ formato(window.document.getElementById('capital').value,2);
	window.document.getElementById('monto_liquidado').innerHTML='$ '+ formato(window.document.getElementById('capital').value,2);
	window.document.getElementById('monto_intereses').innerHTML='$ '+ totalinteres;
	window.document.getElementById('monto_seguro').innerHTML='$ '+ totaldesgravam;
	montointseg = totalinteres + totaldesgravam;
	window.document.getElementById('monto_intseg').innerHTML='$ '+ montointseg;
	montocapcarga = formato(princ + montointseg,2);
	window.document.getElementById('monto_capcarga').innerHTML='$ '+ montocapcarga;
	window.document.getElementById('amortizacion').innerHTML = txtcuadro;
          
}



function isValidCI(ci) {
         var documentoI=window.document.getElementById('cedula').value;
	//alert("cedula param es: "+ci);
	//alert("cedula docu es: "+documentoI);

    var tipoform=window.document.getElementById('tipoform').value;
    /*
    alert("TFORM param es: "+tipoform);

    
    if(tipoform=="R")
    { 
        alert("es reclamos");
        return false; 
    }
    else
    {
        alert("NO es reclamos");
        return false;

    } */


	var isNumeric = true;
	var total = 0, 
		individual;	

	for (var position = 0 ; position < 10 ; position++) {
		// Obtiene cada posición del número de cédula
		// Se convierte a string en caso de que 'ci' sea un valor numérico
		individual = ci.toString().substring(position, position + 1)

		if(isNaN(individual)) {
			console.log(ci, position,individual, isNaN(individual))
			isNumeric=false;				
			break;			
		} else {
			// Si la posición es menor a 9
			if(position < 9) {
				// Si la posición es par, osea 0, 2, 4, 6, 8.
				if(position % 2 == 0) {
					// Si el número individual de la cédula es mayor a 5
					if(parseInt(individual)*2 > 9) {
						// Se duplica el valor, se obtiene la parte decimal y se aumenta uno 
						// y se lo suma al total
						total += 1 + ((parseInt(individual)*2)%10);
					} else {
						// Si el número individual de la cédula es menor que 5 solo se lo duplica
						// y se lo suma al total
						total += parseInt(individual)*2;
					}
				// Si la posición es impar (1, 3, 5, 7)
				}else {
					// Se suma el número individual de la cédula al total
					total += parseInt(individual);		    		
				}
			} 
		}
	}

	if((total % 10) != 0) {
		total =  (total - (total%10) + 10) - total;		
	} else {
		total = 0 ; 	
	}


	if(isNumeric) {	
		// El total debe ser igual al último número de la cédula
		console.log(ci, total, individual);
		console.log(ci, typeof ci, ci.length)
		// La cédula debe contener al menos 10 dígitos
		if(ci.toString().length != 10) { 
			alert("La c\u00E9dula debe ser de: 10 d\u00EDgitos.");
			return false; 
		}

		// El número de cédula no debe ser cero
		if (parseInt(ci, 10) == 0) { 
			alert("La c\u00E9dula ingresada no puede ser cero.");
			return false;
		}

		// El total debe ser igual al último número de la cédula
		if(total != parseInt(individual)) { 
			alert("La c\u00E9dula ingresada no es v\u00E1lida.");
			return false;
		} 

		console.log('cédula válida', ci);
        if(tipoform=="R"){
            document.user_form.action = "enviarreclamo.php";  
        }
        else{
         document.user_form.action = "enviar.php";
        }
		
		return true;			
	}

	// Si no es un número  
	alert("El dato solo puede contener numeros.");
	return false;
}