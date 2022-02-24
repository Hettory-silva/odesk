                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>


<!-- Jquery JS-->
<script src="../vendor/jquery-3.2.1.min.js"></script>
    <!-- Bootstrap JS-->
    <script src="../vendor/bootstrap-4.1/popper.min.js"></script>
    <script src="../vendor/bootstrap-4.1/bootstrap.min.js"></script>
    <!-- Vendor JS       -->
    <script src="../vendor/slick/slick.min.js">
    </script>
    <script src="../vendor/wow/wow.min.js"></script>
    <script src="../vendor/animsition/animsition.min.js"></script>
    <script src="../vendor/bootstrap-progressbar/bootstrap-progressbar.min.js">
    </script>
    <script src="../vendor/counter-up/jquery.waypoints.min.js"></script>
    <script src="../vendor/counter-up/jquery.counterup.min.js">
    </script>
    <script src="../vendor/circle-progress/circle-progress.min.js"></script>
    <script src="../vendor/perfect-scrollbar/perfect-scrollbar.js"></script>
    <script src="../vendor/chartjs/Chart.bundle.min.js"></script>
    <script src="../vendor/select2/select2.min.js">
    </script>

    <!-- select2 -->
    <script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-beta.1/dist/js/select2.min.js"></script>
    <script type="text/javascript">
        $(document).ready(function() {
            $('.js-example-basic-single').select2();
        });
        $(".js-example-basic-single").select2({
            width: 'resolve'
        });
    </script>

    
    <!-- Main JS-->
    <script src="../js/modal.js"></script>
    <script src="../js/modal_oco.js"></script>
    <script src="../js/main.js"></script>
	<script src="../js/jquery.min.js"></script>
    <script>window.jQuery || document.write('<script src="<?php echo BASEURL; ?>../js/jquery-1.11.2.min.js"><\/script>')</script>
    
    <!-- datatable -->
    <script type="text/javascript" charset="utf8" src="https://code.jquery.com/jquery-3.5.1.js"></script>
    <script type="text/javascript" charset="utf8" src="https://cdn.datatables.net/1.10.21/js/jquery.dataTables.min.js"></script>
    <script type="text/javascript" charset="utf8" src="https://cdn.datatables.net/1.10.21/js/dataTables.bootstrap4.min.js"></script>
    


    <script src="<?php echo BASEURL; ?>js/bootstrap.min.js"></script>

    <script src="<?php echo BASEURL; ?>js/main.js"></script>
    <script type="text/javascript">
        $(document).ready(function(){
            $('#example').DataTable({
                    "language": {
                        "lengthMenu": "Mostrando _MENU_ registros por página",
                        "zeroRecords": "Nada encontrado",
                        "info": "Mostrando página _PAGE_ de _PAGES_",
                        "infoEmpty": "Nenhum registro disponível",
                        "infoFiltered": "(filtrado de _MAX_ registros no total)"
                    }
                });
        });


        $.ajaxSetup({
            headers: {
                'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
            }
        });
        criausu();
        $('.local').hide();
        editChamado();

        
       

        function criausu() {
            $('.predioselecionado').on('click', function (s) {
                s.preventDefault();
                var Identificador = $(this).attr('id');
                var predio = $(this).val();
				if (predio == "1") {
                    $('.1').show();
                    $('.2').hide();
                    $('.3').hide();
                    $('.local').show();
                }
                if (predio == "2") {
                    $('.1').hide();
                    $('.3').hide();
                    $('.2').show();
                    $('.local').show();
                }

                if (predio == "3") {
                    $('.1').hide();
                    $('.3').show();
                    $('.2').hide();
                    $('.local').show();
                }

                if (predio == "" || predio == null || predio=="Escolher...") {
                    $('.local').hide();
                }


                // return false;
            });
        }


        function editChamado() {
            $('.predioselecionadoedit').on('click', function (s) {
                s.preventDefault();
                var Identificador = $(this).attr('id');
                var predio = $(this).val();
				if (predio == "1") {
                    $('.1').show();
                    $('.2').hide();
                    $('.3').hide();
                    $('.localedit').show();
                }
                if (predio == "2") {
                    $('.1').hide();
                    $('.3').hide();
                    $('.2').show();
                    $('.localedit').show();
                }

                if (predio == "3") {
                    $('.1').hide();
                    $('.3').show();
                    $('.2').hide();
                    $('.localedit').show();
                }

                if (predio == "" || predio == null || predio=="Escolher...") {
                    $('.localedit').hide();
                }


                // return false;
            });
        
        }
    </script>



</body>

</html>
<!-- end document-->
